import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const PROFILE_STORAGE_KEY = "uangjajan_profile_v1";

export default function useProfile(user) {
  const userId = user?.id;
  const isAnonymous = user?.is_anonymous === true;

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const requestIdRef = useRef(0);

  const googlePhoto = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;

  const getGooglePhoto = useCallback(() => {
    return googlePhoto;
  }, [googlePhoto]);

  // Migrasi profil lama dari localStorage ke Supabase
  const migrateLegacyProfile = useCallback(
    async (databaseProfile) => {
      const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);

      if (!savedProfile) {
        return { data: databaseProfile, error: null };
      }

      let legacyProfile;

      try {
        legacyProfile = JSON.parse(savedProfile);
      } catch {
        return {
          data: databaseProfile,
          error: new Error("Data profil lama tidak dapat dibaca."),
        };
      }

      // Jangan menimpa profil yang sudah pernah diatur di Supabase
      if (databaseProfile.display_name !== "Pengguna" || databaseProfile.avatar_path) {
        return { data: databaseProfile, error: null };
      }

      const displayName = legacyProfile.name?.trim() || "Pengguna";

      // Upload foto lama jika berupa Base64
      if (legacyProfile.photo?.startsWith("data:")) {
        let filePath;

        try {
          const response = await fetch(legacyProfile.photo);
          const imageBlob = await response.blob();

          const fileExtension = imageBlob.type.split("/")[1] || "jpg";
          filePath = `${userId}/avatar-${crypto.randomUUID()}.${fileExtension}`;

          const { error: uploadError } = await supabase.storage.from("avatars").upload(filePath, imageBlob, {
            contentType: imageBlob.type,
            upsert: false,
          });

          if (uploadError) {
            return { data: databaseProfile, error: uploadError };
          }
        } catch (error) {
          return {
            data: databaseProfile,
            error: new Error(error.message || "Gagal memindahkan foto profil lama."),
          };
        }

        const { data, error } = await supabase
          .from("profiles")
          .update({
            display_name: displayName,
            avatar_path: filePath,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId)
          .select("display_name, avatar_path")
          .single();

        if (error) {
          await supabase.storage.from("avatars").remove([filePath]);

          return { data: databaseProfile, error };
        }

        localStorage.removeItem(PROFILE_STORAGE_KEY);

        return { data, error: null };
      }

      // Jika tidak ada foto Base64, cukup migrasikan nama
      const { data, error } = await supabase
        .from("profiles")
        .update({
          display_name: displayName,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .select("display_name, avatar_path")
        .single();

      if (error) {
        return { data: databaseProfile, error };
      }

      localStorage.removeItem(PROFILE_STORAGE_KEY);

      return { data, error: null };
    },
    [userId],
  );

  // Mengambil URL foto profil
  const getProfilePhoto = useCallback(
    async (avatarPath) => {
      if (avatarPath) {
        const { data, error } = await supabase.storage.from("avatars").createSignedUrl(avatarPath, 3600);

        if (!error) {
          return data.signedUrl;
        }
      }

      return getGooglePhoto();
    },
    [getGooglePhoto],
  );

  // Mengambil profil dari Supabase
  const fetchProfile = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!userId) {
      setProfile(null);
      setIsLoading(false);
      setProfileError("");

      return { error: null };
    }

    setIsLoading(true);
    setProfileError("");

    const { data, error } = await supabase
      .from("profiles")
      .select("display_name, avatar_path")
      .eq("user_id", userId)
      .single();

    if (requestId !== requestIdRef.current) {
      return { error: null };
    }

    if (error) {
      setProfileError(error.message);
      setIsLoading(false);

      return { error };
    }

    // Migrasikan profil lama jika memenuhi syarat
    const migrationResult = await migrateLegacyProfile(data);

    if (requestId !== requestIdRef.current) {
      return { error: null };
    }

    if (migrationResult.error) {
      setProfileError(migrationResult.error.message);
      setIsLoading(false);

      return { error: migrationResult.error };
    }

    const currentProfile = migrationResult.data;
    const photo = await getProfilePhoto(currentProfile.avatar_path);

    if (requestId !== requestIdRef.current) {
      return { error: null };
    }

    setProfile({
      name: currentProfile.display_name || "Pengguna",
      photo,
      avatarPath: currentProfile.avatar_path || null,
    });

    setIsLoading(false);

    return { error: null };
  }, [userId, migrateLegacyProfile, getProfilePhoto]);

  useEffect(() => {
    let isActive = true;

    Promise.resolve().then(() => {
      if (isActive) {
        fetchProfile();
      }
    });

    return () => {
      isActive = false;
      requestIdRef.current += 1;
    };
  }, [fetchProfile]);

  // Memperbarui nama profil
  const updateProfile = useCallback(
    async (updatedProfile) => {
      if (!userId) {
        return { error: new Error("Sesi pengguna tidak ditemukan.") };
      }

      const displayName = updatedProfile.name?.trim();

      if (!displayName) {
        return { error: new Error("Nama profil tidak boleh kosong.") };
      }

      const { data, error } = await supabase
        .from("profiles")
        .update({
          display_name: displayName,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .select("display_name, avatar_path")
        .single();

      if (error) {
        return { error };
      }

      const photo = await getProfilePhoto(data.avatar_path);

      setProfile({
        name: data.display_name,
        photo,
        avatarPath: data.avatar_path || null,
      });

      return { error: null };
    },
    [userId, getProfilePhoto],
  );

  // Mengunggah foto profil baru
  const uploadAvatar = useCallback(
    async (compressedImage) => {
      if (!userId) {
        return { error: new Error("Sesi pengguna tidak ditemukan.") };
      }

      if (isAnonymous) {
        return { error: new Error("Hubungkan akun Google terlebih dahulu untuk mengganti foto profil.") };
      }

      if (!compressedImage?.startsWith("data:image/")) {
        return { error: new Error("Format foto profil tidak valid.") };
      }

      let filePath;

      try {
        const response = await fetch(compressedImage);
        const imageBlob = await response.blob();

        if (imageBlob.size > 2 * 1024 * 1024) {
          return { error: new Error("Ukuran foto setelah dikompres maksimal 2 MB.") };
        }

        const extensionMap = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        };

        const fileExtension = extensionMap[imageBlob.type];

        if (!fileExtension) {
          return { error: new Error("Format foto harus JPEG, PNG, atau WebP.") };
        }

        filePath = `${userId}/avatar-${crypto.randomUUID()}.${fileExtension}`;

        const { error: uploadError } = await supabase.storage.from("avatars").upload(filePath, imageBlob, {
          contentType: imageBlob.type,
          upsert: false,
        });

        if (uploadError) {
          return { error: uploadError };
        }

        const { data, error } = await supabase
          .from("profiles")
          .update({
            avatar_path: filePath,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId)
          .select("display_name, avatar_path")
          .single();

        if (error) {
          await supabase.storage.from("avatars").remove([filePath]);

          return { error };
        }

        const photo = await getProfilePhoto(data.avatar_path);

        setProfile({
          name: data.display_name || "Pengguna",
          photo,
          avatarPath: data.avatar_path || null,
        });

        // Hapus foto lama setelah foto baru berhasil disimpan
        const oldAvatarPath = profile?.avatarPath;

        if (oldAvatarPath && oldAvatarPath !== filePath) {
          await supabase.storage.from("avatars").remove([oldAvatarPath]);
        }

        return { error: null };
      } catch (error) {
        if (filePath) {
          await supabase.storage.from("avatars").remove([filePath]);
        }

        return {
          error: new Error(error.message || "Gagal mengunggah foto profil."),
        };
      }
    },
    [userId, isAnonymous, profile, getProfilePhoto],
  );

  // Menghapus foto profil
  const removeAvatar = useCallback(async () => {
    if (!userId) {
      return { error: new Error("Sesi pengguna tidak ditemukan.") };
    }

    if (isAnonymous) {
      return { error: new Error("Hubungkan akun Google terlebih dahulu untuk menghapus foto profil.") };
    }

    const oldAvatarPath = profile?.avatarPath;

    if (!oldAvatarPath) {
      setProfile((currentProfile) => ({
        ...currentProfile,
        photo: getGooglePhoto(),
        avatarPath: null,
      }));

      return { error: null };
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        avatar_path: null,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .select("display_name, avatar_path")
      .single();

    if (error) {
      return { error };
    }

    setProfile({
      name: data.display_name || "Pengguna",
      photo: getGooglePhoto(),
      avatarPath: null,
    });

    // Hapus file lama setelah database berhasil diperbarui
    const { error: removeError } = await supabase.storage.from("avatars").remove([oldAvatarPath]);

    return {
      error: null,
      cleanupError: removeError || null,
    };
  }, [userId, isAnonymous, profile, getGooglePhoto]);
  return {
    profile,
    isLoading,
    profileError,
    updateProfile,
    uploadAvatar,
    removeAvatar,
    refreshProfile: fetchProfile,
  };
}

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";

import { getGooglePhoto, getProfilePhoto } from "../utils/profile/profileUtils";

import { migrateLegacyProfile } from "../utils/profile/legacyProfileMigration";

export default function useProfile(user) {
  const userId = user?.id;
  const isAnonymous = user?.is_anonymous === true;

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const requestIdRef = useRef(0);

  const googlePhoto = getGooglePhoto(user);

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
    const migrationResult = await migrateLegacyProfile(data, userId);

    if (requestId !== requestIdRef.current) {
      return { error: null };
    }

    if (migrationResult.error) {
      setProfileError(migrationResult.error.message);
      setIsLoading(false);

      return { error: migrationResult.error };
    }

    const currentProfile = migrationResult.data;
    const photo = await getProfilePhoto(currentProfile.avatar_path, googlePhoto);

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
  }, [userId, googlePhoto]);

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

      const photo = await getProfilePhoto(data.avatar_path, googlePhoto);

      setProfile({
        name: data.display_name,
        photo,
        avatarPath: data.avatar_path || null,
      });

      return { error: null };
    },
    [userId, googlePhoto],
  );

  // Mengunggah foto profil baru
  const uploadAvatar = useCallback(
    async (compressedImage) => {
      if (!userId) {
        return { error: new Error("Sesi pengguna tidak ditemukan.") };
      }

      if (isAnonymous) {
        return {
          error: new Error("Hubungkan akun Google terlebih dahulu untuk mengganti foto profil."),
        };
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

        const photo = await getProfilePhoto(data.avatar_path, googlePhoto);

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
    [userId, isAnonymous, profile, googlePhoto],
  );

  // Menghapus foto profil
  const removeAvatar = useCallback(async () => {
    if (!userId) {
      return { error: new Error("Sesi pengguna tidak ditemukan.") };
    }

    if (isAnonymous) {
      return {
        error: new Error("Hubungkan akun Google terlebih dahulu untuk menghapus foto profil."),
      };
    }

    const oldAvatarPath = profile?.avatarPath;

    if (!oldAvatarPath) {
      setProfile((currentProfile) => ({
        ...currentProfile,
        photo: googlePhoto,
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
      photo: googlePhoto,
      avatarPath: null,
    });

    // Hapus file lama setelah database berhasil diperbarui
    const { error: removeError } = await supabase.storage.from("avatars").remove([oldAvatarPath]);

    return {
      error: null,
      cleanupError: removeError || null,
    };
  }, [userId, isAnonymous, profile, googlePhoto]);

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

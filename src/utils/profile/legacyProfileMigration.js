import { supabase } from "../../lib/supabaseClient";
import { PROFILE_STORAGE_KEY } from "./profileUtils";

// Migrasi profil lama dari localStorage ke Supabase
export async function migrateLegacyProfile(databaseProfile, userId) {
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
}

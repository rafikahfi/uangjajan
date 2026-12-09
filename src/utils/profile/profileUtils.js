import { supabase } from "../../lib/supabaseClient";

export const PROFILE_STORAGE_KEY = "uangjajan_profile_v1";

// Mengambil foto profil dari metadata Google
export function getGooglePhoto(user) {
  return user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;
}

// Mengambil URL foto profil dari Supabase Storage
// Jika gagal atau tidak memiliki avatar, gunakan foto Google
export async function getProfilePhoto(avatarPath, googlePhoto) {
  if (avatarPath) {
    const { data, error } = await supabase.storage.from("avatars").createSignedUrl(avatarPath, 3600);

    if (!error) {
      return data.signedUrl;
    }
  }

  return googlePhoto;
}

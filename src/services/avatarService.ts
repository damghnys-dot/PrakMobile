import { supabase } from "../lib/supabase";

const AVATAR_BUCKET = "avatars";
const BASE64_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

const BASE64_LOOKUP = new Uint8Array(128);
for (let i = 0; i < BASE64_CHARS.length; i++) {
  BASE64_LOOKUP[BASE64_CHARS.charCodeAt(i)] = i;
}
BASE64_LOOKUP["-".charCodeAt(0)] = 62;
BASE64_LOOKUP["_".charCodeAt(0)] = 63;

export function base64ToUint8Array(base64: string): Uint8Array {
  const cleaned = base64
    .replace(/^data:[^;]+;base64,/, "")
    .replace(/[\r\n\s]/g, "");

  if (cleaned.length === 0) {
    return new Uint8Array(0);
  }

  let padding = 0;
  if (cleaned.endsWith("==")) {
    padding = 2;
  } else if (cleaned.endsWith("=")) {
    padding = 1;
  }

  const byteLength = Math.floor((cleaned.length * 3) / 4) - padding;
  const bytes = new Uint8Array(Math.max(0, byteLength));

  let byteIndex = 0;
  for (let i = 0; i < cleaned.length; i += 4) {
    const c1 = cleaned.charCodeAt(i);
    const c2 = cleaned.charCodeAt(i + 1);
    const c3 = cleaned.charCodeAt(i + 2);
    const c4 = cleaned.charCodeAt(i + 3);

    const enc1 = c1 < 128 ? BASE64_LOOKUP[c1] : 0;
    const enc2 = c2 < 128 ? BASE64_LOOKUP[c2] : 0;
    const enc3 = c3 < 128 ? BASE64_LOOKUP[c3] : 0;
    const enc4 = c4 < 128 ? BASE64_LOOKUP[c4] : 0;

    if (byteIndex < bytes.length) {
      bytes[byteIndex++] = (enc1 << 2) | (enc2 >> 4);
    }
    if (byteIndex < bytes.length && cleaned[i + 2] !== "=") {
      bytes[byteIndex++] = ((enc2 & 15) << 4) | (enc3 >> 2);
    }
    if (byteIndex < bytes.length && cleaned[i + 3] !== "=") {
      bytes[byteIndex++] = ((enc3 & 3) << 6) | enc4;
    }
  }

  return bytes;
}

export async function uploadUserAvatar(
  userId: string,
  base64Data: string,
  mimeType?: string,
): Promise<string> {
  const contentType =
    mimeType && mimeType.trim().length > 0 ? mimeType.trim() : "image/jpeg";
  const filePath = `${userId}/avatar.jpg`;
  const bytes = base64ToUint8Array(base64Data);

  if (bytes.length === 0) {
    throw new Error("Data gambar tidak valid atau kosong.");
  }

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(filePath, bytes, {
      contentType,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicUrlData } = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl(filePath);

  const finalUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;

  const { error: updateError } = await supabase.auth.updateUser({
    data: { avatar_url: finalUrl },
  });

  if (updateError) {
    throw new Error(updateError.message);
  }

  return finalUrl;
}

export async function removeUserAvatar(userId: string): Promise<void> {
  const filePath = `${userId}/avatar.jpg`;

  const { error: removeError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove([filePath]);

  if (
    removeError &&
    !removeError.message.toLowerCase().includes("not found")
  ) {
    throw new Error(removeError.message);
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: { avatar_url: null },
  });

  if (updateError) {
    throw new Error(updateError.message);
  }
}

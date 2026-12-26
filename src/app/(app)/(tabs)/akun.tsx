import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabase";
import {
  removeUserAvatar,
  uploadUserAvatar,
} from "../../../services/avatarService";

interface AccountMenuItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

export default function AkunTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { user } = useAuth();

  const metadataAvatarUrl =
    typeof user?.user_metadata?.avatar_url === "string" &&
    user.user_metadata.avatar_url.trim().length > 0
      ? user.user_metadata.avatar_url.trim()
      : null;

  const [avatarUrl, setAvatarUrl] = useState<string | null>(metadataAvatarUrl);
  const [showAvatarPreview, setShowAvatarPreview] = useState<boolean>(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState<boolean>(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState<boolean>(false);
  const [profileImageError, setProfileImageError] = useState<string | null>(
    null,
  );
  const [confirmLogout, setConfirmLogout] = useState<boolean>(false);
  const [loggingOut, setLoggingOut] = useState<boolean>(false);

  useEffect(() => {
    let isActive = true;
    const syncAvatar = async () => {
      await Promise.resolve();
      if (isActive) {
        setAvatarUrl(metadataAvatarUrl);
      }
    };
    void syncAvatar();

    return () => {
      isActive = false;
    };
  }, [metadataAvatarUrl]);

  const callsignMeta = user?.user_metadata?.callsign;
  const memberName =
    typeof callsignMeta === "string" && callsignMeta.trim().length > 0
      ? callsignMeta.trim()
      : user?.email || "Member TRIO";
  const memberEmail = user?.email || "-";
  const memberInitial = memberName.charAt(0).toUpperCase() || "M";

  const handlePickProfileImage = async () => {
    if (isUploadingAvatar || isRemovingAvatar) return;
    setProfileImageError(null);

    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        setProfileImageError(
          "Izin akses galeri foto ditolak. Aktifkan izin galeri di pengaturan perangkat.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });

      if (
        !result.canceled &&
        result.assets &&
        result.assets[0]?.base64 &&
        user
      ) {
        setIsUploadingAvatar(true);
        const uploadedUrl = await uploadUserAvatar(
          user.id,
          result.assets[0].base64,
        );
        setAvatarUrl(uploadedUrl);
      } else if (
        !result.canceled &&
        result.assets &&
        result.assets.length > 0 &&
        !result.assets[0]?.base64
      ) {
        setProfileImageError(
          "Gagal membaca data foto. Silakan pilih gambar lain dari galeri.",
        );
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengunggah foto profil ke server.";
      setProfileImageError(msg);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveProfileImage = async () => {
    if (!user || isUploadingAvatar || isRemovingAvatar) return;
    setProfileImageError(null);
    setIsRemovingAvatar(true);

    try {
      await removeUserAvatar(user.id);
      setAvatarUrl(null);
      setShowAvatarPreview(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal menghapus foto profil dari server.";
      setProfileImageError(msg);
    } finally {
      setIsRemovingAvatar(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await supabase.auth.signOut();
    } finally {
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  };

  const menuItems: AccountMenuItem[] = [
    {
      id: "pesanan",
      title: "Pesanan Saya",
      subtitle: "Lihat status rental aktif dan riwayat booking",
      icon: "receipt-outline",
      onPress: () => router.push("/(app)/(tabs)/pesanan"),
    },
    {
      id: "notifikasi",
      title: "Pusat Notifikasi",
      subtitle: "Token push FCM, pengingat jadwal, dan log notifikasi",
      icon: "notifications-outline",
      onPress: () => router.push("/(app)/notifikasi"),
    },
    {
      id: "kamera",
      title: "Verifikasi Kamera (KTP/Jaminan)",
      subtitle: "Ambil foto identitas langsung dengan kamera",
      icon: "camera-outline",
      onPress: () => router.push("/(app)/kamera"),
    },
    {
      id: "dokumen",
      title: "Dokumen Persyaratan",
      subtitle: "Lampirkan berkas persyaratan sewa dari HP",
      icon: "document-text-outline",
      onPress: () => router.push("/(app)/dokumen"),
    },
    {
      id: "tentang",
      title: "Tentang TRIO PlayStation",
      subtitle: "Profil bisnis, fasilitas unit, dan layanan kami",
      icon: "information-circle-outline",
      onPress: () => router.push("/(app)/tentang"),
    },
  ];

  const previewSize = Math.min(windowWidth - 40, windowHeight * 0.6, 420);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.profileCard}>
            <View style={styles.profileTopRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.avatarContainer,
                  avatarUrl !== null && pressed && styles.pressed,
                ]}
                onPress={() => setShowAvatarPreview(true)}
                disabled={!avatarUrl}
                accessibilityRole="button"
                accessibilityLabel="Lihat foto profil"
              >
                {avatarUrl !== null ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarInitial}>{memberInitial}</Text>
                )}
              </Pressable>

              <View style={styles.profileInfo}>
                <View style={styles.memberBadge}>
                  <Text style={styles.memberBadgeText}>MEMBER AKTIF</Text>
                </View>
                <Text style={styles.memberName} numberOfLines={1}>
                  {memberName}
                </Text>
                <Text style={styles.memberEmail} numberOfLines={1}>
                  {memberEmail}
                </Text>
              </View>
            </View>

            {profileImageError && (
              <Text style={styles.errorText}>{profileImageError}</Text>
            )}

            <View style={styles.photoActionRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.photoPrimaryBtn,
                  (isUploadingAvatar || isRemovingAvatar) && styles.disabledBtn,
                  pressed && styles.pressedScale,
                ]}
                onPress={handlePickProfileImage}
                disabled={isUploadingAvatar || isRemovingAvatar}
              >
                {isUploadingAvatar ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.photoPrimaryText}>Mengunggah...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="image-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.photoPrimaryText}>
                      Ubah Foto Profil
                    </Text>
                  </>
                )}
              </Pressable>

              {avatarUrl !== null && (
                <Pressable
                  style={({ pressed }) => [
                    styles.photoRemoveBtn,
                    (isUploadingAvatar || isRemovingAvatar) &&
                      styles.disabledBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleRemoveProfileImage}
                  disabled={isUploadingAvatar || isRemovingAvatar}
                >
                  {isRemovingAvatar ? (
                    <ActivityIndicator size="small" color="#DC2626" />
                  ) : (
                    <>
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#DC2626"
                      />
                      <Text style={styles.photoRemoveText}>Hapus Foto</Text>
                    </>
                  )}
                </Pressable>
              )}
            </View>
          </View>

          <View style={styles.menuCard}>
            <Text style={styles.sectionHeading}>Layanan & Pengaturan</Text>

            {menuItems.map((item, index) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.menuRow,
                  index < menuItems.length - 1 && styles.menuRowBorder,
                  pressed && styles.menuRowPressed,
                ]}
                onPress={item.onPress}
              >
                <View style={styles.menuIconWrap}>
                  <Ionicons name={item.icon} size={20} color="#0194F3" />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>
            ))}
          </View>

          <View style={styles.logoutCard}>
            {confirmLogout ? (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmTitle}>Keluar dari Akun?</Text>
                <Text style={styles.confirmSubtitle}>
                  Anda perlu masuk kembali untuk mengakses pesanan dan booking.
                </Text>
                <View style={styles.confirmButtonsRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.cancelConfirmBtn,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => setConfirmLogout(false)}
                    disabled={loggingOut}
                  >
                    <Text style={styles.cancelConfirmText}>Batal</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.confirmLogoutBtn,
                      loggingOut && styles.disabledBtn,
                      pressed && styles.pressedScale,
                    ]}
                    onPress={handleLogout}
                    disabled={loggingOut}
                  >
                    {loggingOut ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.confirmLogoutText}>Ya, Keluar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                style={({ pressed }) => [
                  styles.logoutButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => setConfirmLogout(true)}
              >
                <Ionicons name="log-out-outline" size={18} color="#DC2626" />
                <Text style={styles.logoutButtonText}>Keluar dari Akun</Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showAvatarPreview}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAvatarPreview(false)}
      >
        <View style={styles.previewOverlay}>
          <Pressable
            style={styles.previewBackdrop}
            onPress={() => setShowAvatarPreview(false)}
            accessibilityRole="button"
            accessibilityLabel="Tutup pratinjau foto profil"
          />

          <Pressable
            style={({ pressed }) => [
              styles.previewCloseBtn,
              { top: Math.max(insets.top + 12, 20) },
              pressed && styles.pressed,
            ]}
            onPress={() => setShowAvatarPreview(false)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </Pressable>

          <View style={styles.previewContent} pointerEvents="box-none">
            {avatarUrl !== null && (
              <Image
                source={{ uri: avatarUrl }}
                style={[
                  styles.previewImage,
                  { width: previewSize, height: previewSize },
                ]}
                resizeMode="contain"
              />
            )}
            <Text style={styles.previewMemberName} numberOfLines={2}>
              {memberName}
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 680,
    gap: 14,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: "#0194F3",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 999,
  },
  avatarInitial: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
  },
  profileInfo: {
    flex: 1,
  },
  memberBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#EBF5FF",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 4,
  },
  memberBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0071DC",
    letterSpacing: 0.8,
  },
  memberName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  memberEmail: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
    lineHeight: 17,
  },
  photoActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  photoPrimaryBtn: {
    flex: 1,
    backgroundColor: "#0194F3",
    borderRadius: 10,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  photoPrimaryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  photoRemoveBtn: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  photoRemoveText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingTop: 14,
    paddingBottom: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    minHeight: 56,
    gap: 12,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  menuRowPressed: {
    backgroundColor: "#F8FAFC",
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EBF5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  menuSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  logoutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  logoutButton: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutButtonText: {
    color: "#DC2626",
    fontSize: 14,
    fontWeight: "800",
  },
  confirmBox: {
    padding: 4,
  },
  confirmTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  confirmSubtitle: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
    marginBottom: 14,
  },
  confirmButtonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  cancelConfirmBtn: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelConfirmText: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "700",
  },
  confirmLogoutBtn: {
    flex: 1,
    backgroundColor: "#DC2626",
    borderRadius: 10,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmLogoutText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  disabledBtn: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  previewOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  previewBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#000000",
    opacity: 0.94,
  },
  previewCloseBtn: {
    position: "absolute",
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  previewContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    zIndex: 2,
  },
  previewImage: {
    borderRadius: 16,
  },
  previewMemberName: {
    marginTop: 18,
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
});

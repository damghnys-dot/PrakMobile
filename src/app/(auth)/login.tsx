import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { UserRole } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

const ADMIN_SECRET_CODE = "ADMIN2026";

export default function LoginScreen() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<UserRole>("user");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [callsign, setCallsign] = useState<string>("");
  const [adminCode, setAdminCode] = useState<string>("");
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const isAdmin = selectedRole === "admin";

  const handleSelectRole = async (role: UserRole) => {
    await Haptics.selectionAsync();
    setSelectedRole(role);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleToggleMode = async () => {
    await Haptics.selectionAsync();
    setIsRegistering((prev) => !prev);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async () => {
    if (loading) return;

    const trimmedEmail = email.trim();
    const trimmedCallsign = callsign.trim();

    setErrorMsg(null);
    setInfoMsg(null);

    if (!trimmedEmail || !password) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Email dan kata sandi wajib diisi.");
      return;
    }

    if (isRegistering && !trimmedCallsign) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(
        isAdmin
          ? "Nama Admin wajib diisi saat mendaftar."
          : "Nama Member wajib diisi saat mendaftar."
      );
      return;
    }

    if (isRegistering && isAdmin && adminCode.trim() !== ADMIN_SECRET_CODE) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Kode Registrasi Admin tidak valid. (Gunakan: ADMIN2026)");
      return;
    }

    if (password.length < 6) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              callsign: trimmedCallsign,
              role: selectedRole,
            },
          },
        });

        if (error) {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setErrorMsg(error.message);
          return;
        }

        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        if (!data.session) {
          setInfoMsg(
            `Pendaftaran akun ${isAdmin ? "Admin" : "Member"} berhasil. Silakan periksa email Anda untuk verifikasi sebelum masuk.`
          );
          setIsRegistering(false);
          setPassword("");
          setAdminCode("");
        } else {
          router.replace(isAdmin ? "/(app)/admin" : "/(app)");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setErrorMsg(error.message);
          return;
        }

        const accountRole: UserRole =
          data.user?.user_metadata?.role === "admin" ? "admin" : "user";

        if (isAdmin && accountRole !== "admin") {
          await supabase.auth.signOut();
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setErrorMsg(
            "Akun ini terdaftar sebagai Member biasa, bukan akun Admin."
          );
          return;
        }

        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace(accountRole === "admin" ? "/(app)/admin" : "/(app)");
      }
    } catch (err: unknown) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("Terjadi kesalahan saat memproses autentikasi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        isAdmin ? styles.safeAreaAdmin : styles.safeAreaUser,
      ]}
    >
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroHeader}>
            <Text
              style={[
                styles.brandBadge,
                isAdmin ? styles.brandBadgeAdmin : styles.brandBadgeUser,
              ]}
            >
              {isAdmin ? "PORTAL ADMINISTRATOR" : "PORTAL MEMBER"}
            </Text>
            <Text style={styles.brandTitle}>TRIO PlayStation</Text>
            <Text style={styles.brandSubtitle}>
              {isAdmin
                ? isRegistering
                  ? "Buat akun pengelola untuk memantau unit dan konfirmasi pesanan."
                  : "Masuk ke panel admin untuk mengelola pesanan rental PlayStation."
                : isRegistering
                  ? "Daftar akun member baru untuk mulai booking konsol PlayStation."
                  : "Masuk ke akun member Anda untuk mengakses layanan rental."}
            </Text>
          </View>

          <View style={[styles.card, isAdmin && styles.cardAdmin]}>
            <View
              style={[
                styles.roleSwitcher,
                isAdmin ? styles.roleSwitcherAdmin : styles.roleSwitcherUser,
              ]}
            >
              <TouchableOpacity
                style={[styles.roleTab, !isAdmin && styles.roleTabActiveUser]}
                onPress={() => handleSelectRole("user")}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.roleTabText,
                    !isAdmin
                      ? styles.roleTabTextActive
                      : styles.roleTabTextInactiveAdmin,
                  ]}
                >
                  Member / Penyewa
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleTab, isAdmin && styles.roleTabActiveAdmin]}
                onPress={() => handleSelectRole("admin")}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.roleTabText,
                    isAdmin
                      ? styles.roleTabTextActive
                      : styles.roleTabTextInactiveUser,
                  ]}
                >
                  Admin Pengelola
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.formTitle, isAdmin && styles.formTitleAdmin]}>
              {isAdmin
                ? isRegistering
                  ? "Daftar Akun Admin"
                  : "Masuk Panel Admin"
                : isRegistering
                  ? "Daftar Member Baru"
                  : "Masuk Akun Member"}
            </Text>

            {errorMsg && (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Autentikasi Gagal</Text>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {infoMsg && (
              <View style={styles.infoBox}>
                <Text style={styles.infoTitle}>Informasi</Text>
                <Text style={styles.infoText}>{infoMsg}</Text>
              </View>
            )}

            {isRegistering && (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, isAdmin && styles.labelAdmin]}>
                  {isAdmin ? "Nama Admin" : "Nama Member"}
                </Text>
                <TextInput
                  style={[styles.input, isAdmin && styles.inputAdmin]}
                  value={callsign}
                  onChangeText={setCallsign}
                  placeholder={
                    isAdmin
                      ? "Masukkan nama lengkap admin"
                      : "Masukkan nama panggilan atau nama lengkap"
                  }
                  placeholderTextColor={isAdmin ? "#64748B" : "#94A3B8"}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, isAdmin && styles.labelAdmin]}>
                Email {isAdmin ? "Admin" : ""}
              </Text>
              <TextInput
                style={[styles.input, isAdmin && styles.inputAdmin]}
                value={email}
                onChangeText={setEmail}
                placeholder="contoh@email.com"
                placeholderTextColor={isAdmin ? "#64748B" : "#94A3B8"}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, isAdmin && styles.labelAdmin]}>
                Kata Sandi
              </Text>
              <TextInput
                style={[styles.input, isAdmin && styles.inputAdmin]}
                value={password}
                onChangeText={setPassword}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={isAdmin ? "#64748B" : "#94A3B8"}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>

            {isRegistering && isAdmin && (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, isAdmin && styles.labelAdmin]}>
                  Kode Registrasi Admin
                </Text>
                <TextInput
                  style={[styles.input, styles.inputAdmin]}
                  value={adminCode}
                  onChangeText={setAdminCode}
                  placeholder="Masukkan kode admin (ADMIN2026)"
                  placeholderTextColor="#64748B"
                  autoCapitalize="characters"
                  editable={!loading}
                />
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.submitButton,
                isAdmin ? styles.submitButtonAdmin : styles.submitButtonUser,
                loading && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Memproses...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>
                  {isRegistering
                    ? isAdmin
                      ? "Buat Akun Admin"
                      : "Daftar Member Baru"
                    : isAdmin
                      ? "Masuk Dashboard Admin"
                      : "Masuk ke Aplikasi"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchLink}
              onPress={handleToggleMode}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.switchLinkText,
                  isAdmin && styles.switchLinkTextAdmin,
                ]}
              >
                {isRegistering
                  ? "Sudah punya akun? Masuk di sini"
                  : `Belum punya akun ${isAdmin ? "Admin" : "Member"}? Daftar di sini`}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  safeAreaUser: {
    backgroundColor: "#003087",
  },
  safeAreaAdmin: {
    backgroundColor: "#0F172A",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  heroHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  brandBadge: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
    overflow: "hidden",
  },
  brandBadgeUser: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    color: "#E0F2FE",
  },
  brandBadgeAdmin: {
    backgroundColor: "rgba(220, 38, 38, 0.25)",
    color: "#FCA5A5",
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  brandSubtitle: {
    fontSize: 14,
    color: "#CBD5E1",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
    maxWidth: 340,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    shadowColor: "#001845",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  cardAdmin: {
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
  },
  roleSwitcher: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  roleSwitcherUser: {
    backgroundColor: "#F1F5F9",
  },
  roleSwitcherAdmin: {
    backgroundColor: "#0F172A",
  },
  roleTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  roleTabActiveUser: {
    backgroundColor: "#0071DC",
  },
  roleTabActiveAdmin: {
    backgroundColor: "#DC2626",
  },
  roleTabText: {
    fontSize: 13,
    fontWeight: "700",
  },
  roleTabTextActive: {
    color: "#FFFFFF",
  },
  roleTabTextInactiveUser: {
    color: "#475569",
  },
  roleTabTextInactiveAdmin: {
    color: "#94A3B8",
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#003087",
    textAlign: "center",
    marginBottom: 18,
  },
  formTitleAdmin: {
    color: "#F8FAFC",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#991B1B",
    marginBottom: 2,
  },
  errorText: {
    fontSize: 13,
    color: "#B91C1C",
    lineHeight: 18,
  },
  infoBox: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1E40AF",
    marginBottom: 2,
  },
  infoText: {
    fontSize: 13,
    color: "#1D4ED8",
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 6,
  },
  labelAdmin: {
    color: "#CBD5E1",
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
  },
  inputAdmin: {
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    color: "#F8FAFC",
  },
  submitButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  submitButtonUser: {
    backgroundColor: "#0071DC",
  },
  submitButtonAdmin: {
    backgroundColor: "#DC2626",
  },
  submitButtonDisabled: {
    opacity: 0.75,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  switchLink: {
    marginTop: 18,
    alignItems: "center",
    paddingVertical: 4,
  },
  switchLinkText: {
    color: "#003087",
    fontSize: 13,
    fontWeight: "700",
  },
  switchLinkTextAdmin: {
    color: "#FCA5A5",
  },
});
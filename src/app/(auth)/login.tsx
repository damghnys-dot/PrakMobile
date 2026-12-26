import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AuthHeaderArt, AuthHeaderMode } from "../../components/AuthHeaderArt";
import { UserRole } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

type AuthMode = AuthHeaderMode;

const safeSelection = async () => {
  if (Platform.OS === "web") return;
  try {
    await Haptics.selectionAsync();
  } catch {
    // ignore unsupported device haptics
  }
};

const safeNotify = async (type: Haptics.NotificationFeedbackType) => {
  if (Platform.OS === "web") return;
  try {
    await Haptics.notificationAsync(type);
  } catch {
    // ignore unsupported device haptics
  }
};

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<AuthMode>("welcome");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [callsign, setCallsign] = useState<string>("");
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [agreedTerms, setAgreedTerms] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [resettingPassword, setResettingPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const switchMode = async (nextMode: AuthMode) => {
    if (loading || resettingPassword) return;
    await safeSelection();
    setMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setShowPassword(false);
  };

  const handleForgotPassword = async () => {
    if (loading || resettingPassword) return;

    const cleanEmail = email.trim();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!cleanEmail) {
      await safeNotify(Haptics.NotificationFeedbackType.Warning);
      setErrorMsg(
        "Isi alamat email Anda terlebih dahulu untuk mengirim tautan reset password.",
      );
      return;
    }

    setResettingPassword(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
      if (error) {
        await safeNotify(Haptics.NotificationFeedbackType.Error);
        setErrorMsg(error.message);
        return;
      }
      await safeNotify(Haptics.NotificationFeedbackType.Success);
      setInfoMsg(
        "Tautan reset password telah dikirim ke email Anda. Silakan periksa kotak masuk atau folder spam.",
      );
    } catch (err: unknown) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal mengirim tautan reset password.",
      );
    } finally {
      setResettingPassword(false);
    }
  };

  const handleLogin = async () => {
    if (loading || resettingPassword) return;

    const cleanEmail = email.trim();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!cleanEmail || !password) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Email dan password wajib diisi.");
      return;
    }

    if (password.length < 6) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        await safeNotify(Haptics.NotificationFeedbackType.Error);
        setErrorMsg(error.message);
        return;
      }

      const accountRole: UserRole =
        data.user?.user_metadata?.role === "admin" ? "admin" : "user";

      await safeNotify(Haptics.NotificationFeedbackType.Success);
      router.replace(
        accountRole === "admin" ? "/(app)/admin" : "/(app)/(tabs)",
      );
    } catch (err: unknown) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses login.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (loading || resettingPassword) return;

    const cleanCallsign = callsign.trim();
    const cleanEmail = email.trim();
    const cleanWhatsapp = whatsapp.trim();

    setErrorMsg(null);
    setInfoMsg(null);

    if (!cleanCallsign) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Nama Lengkap wajib diisi saat mendaftar.");
      return;
    }

    if (!cleanEmail || !password) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Email dan password wajib diisi.");
      return;
    }

    if (password.length < 6) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    if (!agreedTerms) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(
        "Harap centang persetujuan Syarat & Ketentuan terlebih dahulu.",
      );
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            callsign: cleanCallsign,
            whatsapp: cleanWhatsapp,
          },
        },
      });

      if (error) {
        await safeNotify(Haptics.NotificationFeedbackType.Error);
        setErrorMsg(error.message);
        return;
      }

      await safeNotify(Haptics.NotificationFeedbackType.Success);

      if (!data.session) {
        setMode("login");
        setPassword("");
        setShowPassword(false);
        setInfoMsg(
          "Pendaftaran berhasil. Silakan periksa email Anda untuk verifikasi akun sebelum masuk.",
        );
      } else {
        router.replace("/(app)/(tabs)");
      }
    } catch (err: unknown) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membuat akun baru.",
      );
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading || resettingPassword;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <AuthHeaderArt
            mode={mode}
            onBack={
              mode === "login"
                ? () => switchMode("welcome")
                : mode === "register"
                  ? () => switchMode("login")
                  : undefined
            }
          />

          <View
            style={[
              styles.bottomSheet,
              { paddingBottom: Math.max(insets.bottom + 20, 28) },
            ]}
          >
            <View style={styles.sheetInner}>
              {mode === "welcome" && (
                <View style={styles.welcomeBody}>
                  <View style={styles.welcomeCopy}>
                    <Text style={styles.welcomeTitle} numberOfLines={1}>
                      TRIO PLAYSTATION
                    </Text>
                    <Text style={styles.welcomeSubtitle}>
                      {"PS4, PS5, Nintendo & Xbox siap\ndimainkan hari ini."}
                    </Text>
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryPillButton,
                      styles.welcomeCta,
                      pressed && styles.pressedScale,
                    ]}
                    onPress={() => switchMode("login")}
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryPillText}>Mulai Sekarang</Text>
                  </Pressable>
                </View>
              )}

              {mode === "login" && (
                <View style={styles.formBody}>
                  <View style={styles.formHeader}>
                    <Text style={styles.formTitle}>Masuk</Text>
                    <View style={styles.formSubRow}>
                      <Text style={styles.formSubText}>Belum punya akun? </Text>
                      <Pressable
                        onPress={() => switchMode("register")}
                        disabled={isBusy}
                        hitSlop={8}
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <Text style={styles.formSubLink}>Daftar</Text>
                      </Pressable>
                    </View>
                  </View>

                  {errorMsg && (
                    <View style={styles.errorBanner}>
                      <Ionicons
                        name="alert-circle-outline"
                        size={18}
                        color="#B91C1C"
                      />
                      <Text style={styles.errorBannerText}>{errorMsg}</Text>
                    </View>
                  )}

                  {infoMsg && (
                    <View style={styles.infoBanner}>
                      <Ionicons
                        name="information-circle-outline"
                        size={18}
                        color="#0267C1"
                      />
                      <Text style={styles.infoBannerText}>{infoMsg}</Text>
                    </View>
                  )}

                  <View style={styles.inputBox}>
                    <Ionicons name="mail-outline" size={19} color="#475569" />
                    <TextInput
                      style={styles.textInput}
                      value={email}
                      onChangeText={setEmail}
                      placeholder="Email"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isBusy}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputBox}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={19}
                      color="#475569"
                    />
                    <TextInput
                      style={styles.textInput}
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isBusy}
                      returnKeyType="done"
                      onSubmitEditing={handleLogin}
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={10}
                      disabled={isBusy}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      <Ionicons
                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color="#94A3B8"
                      />
                    </Pressable>
                  </View>

                  <View style={styles.optionsRow}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.checkboxButton,
                        pressed && styles.pressed,
                      ]}
                      onPress={async () => {
                        await safeSelection();
                        setRememberMe((prev) => !prev);
                      }}
                      disabled={isBusy}
                      hitSlop={8}
                    >
                      <Ionicons
                        name={rememberMe ? "checkbox" : "square-outline"}
                        size={20}
                        color={rememberMe ? "#0194F3" : "#94A3B8"}
                      />
                      <Text style={styles.rememberText}>Ingat saya</Text>
                    </Pressable>

                    <Pressable
                      onPress={handleForgotPassword}
                      disabled={isBusy}
                      hitSlop={8}
                      style={({ pressed }) => [pressed && styles.pressed]}
                    >
                      <Text style={styles.forgotText}>
                        {resettingPassword
                          ? "Mengirim..."
                          : "Lupa Password?"}
                      </Text>
                    </Pressable>
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryPillButton,
                      isBusy && styles.disabledButton,
                      pressed && styles.pressedScale,
                    ]}
                    onPress={handleLogin}
                    disabled={isBusy}
                    accessibilityRole="button"
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryPillText}>Masuk Sekarang</Text>
                    )}
                  </Pressable>

                  <View style={styles.securityBadge}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={13}
                      color="#64748B"
                    />
                    <Text style={styles.securityBadgeText}>
                      Sesi Terenkripsi
                    </Text>
                  </View>
                </View>
              )}

              {mode === "register" && (
                <View style={styles.formBody}>
                  <View style={styles.formHeader}>
                    <Text style={styles.formTitle}>Daftar Akun</Text>
                    <View style={styles.formSubRow}>
                      <Text style={styles.formSubText}>Sudah punya akun? </Text>
                      <Pressable
                        onPress={() => switchMode("login")}
                        disabled={isBusy}
                        hitSlop={8}
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <Text style={styles.formSubLink}>Masuk</Text>
                      </Pressable>
                    </View>
                  </View>

                  {errorMsg && (
                    <View style={styles.errorBanner}>
                      <Ionicons
                        name="alert-circle-outline"
                        size={18}
                        color="#B91C1C"
                      />
                      <Text style={styles.errorBannerText}>{errorMsg}</Text>
                    </View>
                  )}

                  {infoMsg && (
                    <View style={styles.infoBanner}>
                      <Ionicons
                        name="information-circle-outline"
                        size={18}
                        color="#0267C1"
                      />
                      <Text style={styles.infoBannerText}>{infoMsg}</Text>
                    </View>
                  )}

                  <View style={styles.inputBox}>
                    <Ionicons name="person-outline" size={19} color="#475569" />
                    <TextInput
                      style={styles.textInput}
                      value={callsign}
                      onChangeText={setCallsign}
                      placeholder="Nama Lengkap"
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="words"
                      editable={!isBusy}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputBox}>
                    <Ionicons name="mail-outline" size={19} color="#475569" />
                    <TextInput
                      style={styles.textInput}
                      value={email}
                      onChangeText={setEmail}
                      placeholder="Email"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isBusy}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputBox}>
                    <Ionicons name="call-outline" size={19} color="#475569" />
                    <TextInput
                      style={styles.textInput}
                      value={whatsapp}
                      onChangeText={setWhatsapp}
                      placeholder="No. WhatsApp"
                      placeholderTextColor="#94A3B8"
                      keyboardType="phone-pad"
                      editable={!isBusy}
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputBox}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={19}
                      color="#475569"
                    />
                    <TextInput
                      style={styles.textInput}
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isBusy}
                      returnKeyType="done"
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={10}
                      disabled={isBusy}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      <Ionicons
                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color="#94A3B8"
                      />
                    </Pressable>
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      styles.termsRow,
                      pressed && styles.pressed,
                    ]}
                    onPress={async () => {
                      await safeSelection();
                      setAgreedTerms((prev) => !prev);
                    }}
                    disabled={isBusy}
                    hitSlop={6}
                  >
                    <Ionicons
                      name={agreedTerms ? "checkbox" : "square-outline"}
                      size={20}
                      color={agreedTerms ? "#0194F3" : "#94A3B8"}
                    />
                    <Text style={styles.termsText}>
                      Setuju{" "}
                      <Text style={styles.termsHighlight}>
                        Syarat &amp; Ketentuan
                      </Text>
                    </Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryPillButton,
                      isBusy && styles.disabledButton,
                      pressed && styles.pressedScale,
                    ]}
                    onPress={handleRegister}
                    disabled={isBusy}
                    accessibilityRole="button"
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryPillText}>
                        Daftar Sekarang
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0267C1",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -24,
    paddingHorizontal: 24,
    paddingTop: 28,
    zIndex: 3,
  },
  sheetInner: {
    flex: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  welcomeBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  welcomeCopy: {
    alignItems: "center",
    width: "100%",
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0194F3",
    letterSpacing: 0.8,
    textAlign: "center",
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },
  welcomeCta: {
    marginTop: 32,
  },
  formBody: {
    width: "100%",
  },
  formHeader: {
    alignItems: "flex-start",
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  formSubRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  formSubText: {
    fontSize: 14,
    color: "#64748B",
  },
  formSubLink: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0194F3",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#B91C1C",
    lineHeight: 18,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#0267C1",
    lineHeight: 18,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 0,
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 22,
  },
  checkboxButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 32,
  },
  rememberText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0194F3",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
    marginBottom: 20,
    minHeight: 32,
  },
  termsText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },
  termsHighlight: {
    color: "#0194F3",
    fontWeight: "600",
  },
  primaryPillButton: {
    backgroundColor: "#0194F3",
    height: 52,
    borderRadius: 26,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryPillText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  disabledButton: {
    opacity: 0.7,
  },
  securityBadge: {
    alignSelf: "center",
    marginTop: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  securityBadgeText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.72,
  },
  pressedScale: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});

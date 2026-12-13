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
import { AuthBottomWave, AuthHeaderArt } from "../../components/AuthHeaderArt";
import { UserRole } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

type AuthMode = "welcome" | "login" | "register";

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
      setErrorMsg("Nama Lengkap / Callsign wajib diisi saat mendaftar.");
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
        "Harap centang persetujuan Syarat & Ketentuan Rental terlebih dahulu.",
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
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                mode === "welcome" ? 0 : Math.max(insets.bottom + 44, 48),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {mode === "welcome" ? (
            <View style={styles.welcomeColumn}>
              <AuthHeaderArt variant="hero" />

              <View style={styles.welcomeCenter}>
                <View style={styles.welcomeTextBlock}>
                  <Text style={styles.welcomeTitle}>TRIO PLAYSTATION</Text>
                  <Text style={styles.welcomeTagline}>
                    Pusat Rental & Game Corner Terlengkap
                  </Text>
                  <Text style={styles.welcomeConsoles}>
                    Sewa PS3 • PS4 • PS5 • Nintendo • Xbox
                  </Text>
                </View>

                <View style={styles.welcomeButtons}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryPillButton,
                      pressed && styles.pressedScale,
                    ]}
                    onPress={() => switchMode("login")}
                  >
                    <Text style={styles.primaryPillText}>Masuk / Login</Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.secondaryPillButton,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => switchMode("register")}
                  >
                    <Text style={styles.secondaryPillText}>
                      Daftar Akun Baru
                    </Text>
                  </Pressable>
                </View>
              </View>

              <AuthBottomWave />
            </View>
          ) : (
            <View style={styles.screenColumn}>
              <AuthHeaderArt
                variant="compact"
                onBack={() => switchMode("welcome")}
              />

              <View style={styles.formWrapper}>
                <View style={styles.formHeader}>
                  <Text style={styles.formTitle}>
                    {mode === "login" ? "MASUK" : "DAFTAR AKUN"}
                  </Text>
                  <Text style={styles.formSubtitle}>
                    {mode === "login"
                      ? "Selamat datang kembali di TRIO PlayStation"
                      : "Mulai sewa konsol impianmu hari ini"}
                  </Text>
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
                      color="#1D4ED8"
                    />
                    <Text style={styles.infoBannerText}>{infoMsg}</Text>
                  </View>
                )}

                {mode === "login" ? (
                  <View style={styles.formFields}>
                    <View style={styles.inputBox}>
                      <Ionicons
                        name="mail-outline"
                        size={19}
                        color="#64748B"
                      />
                      <TextInput
                        style={styles.textInput}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email (contoh: althof@gmail.com)"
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
                        color="#64748B"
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
                      >
                        <Ionicons
                          name={showPassword ? "eye-outline" : "eye-off-outline"}
                          size={20}
                          color="#64748B"
                        />
                      </Pressable>
                    </View>

                    <View style={styles.forgotRow}>
                      <Pressable
                        onPress={handleForgotPassword}
                        disabled={isBusy}
                        hitSlop={8}
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <Text style={styles.forgotText}>
                          {resettingPassword
                            ? "Mengirim tautan..."
                            : "Lupa Password?"}
                        </Text>
                      </Pressable>
                    </View>

                    <Pressable
                      style={({ pressed }) => [
                        styles.primaryPillButton,
                        styles.ctaSpacing,
                        isBusy && styles.disabledButton,
                        pressed && styles.pressedScale,
                      ]}
                      onPress={handleLogin}
                      disabled={isBusy}
                    >
                      {loading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.primaryPillText}>
                          MASUK SEKARANG
                        </Text>
                      )}
                    </Pressable>

                    <View style={styles.switchFooter}>
                      <Text style={styles.switchPromptText}>
                        Belum punya akun?{" "}
                      </Text>
                      <Pressable
                        onPress={() => switchMode("register")}
                        disabled={isBusy}
                        hitSlop={8}
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <Text style={styles.switchLinkText}>
                          Daftar Sekarang
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.formFields}>
                    <View style={styles.inputBox}>
                      <Ionicons
                        name="person-outline"
                        size={19}
                        color="#64748B"
                      />
                      <TextInput
                        style={styles.textInput}
                        value={callsign}
                        onChangeText={setCallsign}
                        placeholder="Nama Lengkap / Callsign"
                        placeholderTextColor="#94A3B8"
                        autoCapitalize="words"
                        editable={!isBusy}
                        returnKeyType="next"
                      />
                    </View>

                    <View style={styles.inputBox}>
                      <Ionicons
                        name="mail-outline"
                        size={19}
                        color="#64748B"
                      />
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
                        name="logo-whatsapp"
                        size={19}
                        color="#64748B"
                      />
                      <TextInput
                        style={styles.textInput}
                        value={whatsapp}
                        onChangeText={setWhatsapp}
                        placeholder="Nomor WhatsApp (contoh: 0812...)"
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
                        color="#64748B"
                      />
                      <TextInput
                        style={styles.textInput}
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Password (minimal 6 karakter)"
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
                      >
                        <Ionicons
                          name={showPassword ? "eye-outline" : "eye-off-outline"}
                          size={20}
                          color="#64748B"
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
                    >
                      <Ionicons
                        name={agreedTerms ? "checkbox" : "square-outline"}
                        size={22}
                        color={agreedTerms ? "#0194F3" : "#94A3B8"}
                      />
                      <Text style={styles.termsText}>
                        Saya setuju dengan Syarat & Ketentuan Rental
                      </Text>
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        styles.primaryPillButton,
                        styles.ctaSpacing,
                        isBusy && styles.disabledButton,
                        pressed && styles.pressedScale,
                      ]}
                      onPress={handleRegister}
                      disabled={isBusy}
                    >
                      {loading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.primaryPillText}>
                          DAFTAR SEKARANG
                        </Text>
                      )}
                    </Pressable>

                    <View style={styles.switchFooter}>
                      <Text style={styles.switchPromptText}>
                        Sudah punya akun?{" "}
                      </Text>
                      <Pressable
                        onPress={() => switchMode("login")}
                        disabled={isBusy}
                        hitSlop={8}
                        style={({ pressed }) => [pressed && styles.pressed]}
                      >
                        <Text style={styles.switchLinkText}>Masuk</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
  },
  screenColumn: {
    flex: 1,
    width: "100%",
  },
  welcomeColumn: {
    flex: 1,
    width: "100%",
    justifyContent: "space-between",
  },
  welcomeCenter: {
    flex: 1,
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  welcomeTextBlock: {
    paddingHorizontal: 24,
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.8,
    textAlign: "center",
  },
  welcomeTagline: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    textAlign: "center",
    marginTop: 8,
  },
  welcomeConsoles: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },
  welcomeButtons: {
    marginTop: 26,
    gap: 12,
    paddingHorizontal: 24,
  },
  formWrapper: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  formHeader: {
    alignItems: "center",
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    letterSpacing: 0.6,
  },
  formSubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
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
    color: "#1D4ED8",
    lineHeight: 18,
  },
  formFields: {
    gap: 12,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 14,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 0,
  },
  forgotRow: {
    alignItems: "flex-end",
    marginTop: -2,
  },
  forgotText: {
    color: "#0194F3",
    fontSize: 13,
    fontWeight: "700",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: "#475569",
    fontWeight: "600",
    lineHeight: 18,
  },
  primaryPillButton: {
    backgroundColor: "#FF5E1F",
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryPillText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  secondaryPillButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#0194F3",
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryPillText: {
    color: "#0194F3",
    fontSize: 15,
    fontWeight: "800",
  },
  ctaSpacing: {
    marginTop: 6,
  },
  disabledButton: {
    opacity: 0.7,
  },
  switchFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  switchPromptText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  switchLinkText: {
    fontSize: 13,
    color: "#0194F3",
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

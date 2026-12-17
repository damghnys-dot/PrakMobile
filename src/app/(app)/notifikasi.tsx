import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  cancelAllNotifications,
  cancelNotificationById,
  PushRegistrationResult,
  registerForPushNotificationsAsync,
  scheduleDailyPromoNotification,
  scheduleReturnReminderNotification,
  sendBookingConfirmationNotification,
} from "../../services/notificationService";

interface ForegroundNotificationLog {
  title: string;
  body: string;
  dataJson: string;
  receivedAt: string;
}

interface ActionFeedback {
  type: "success" | "error";
  message: string;
}

const formatPermissionLabel = (status: string): string => {
  if (status === "granted") return "Diizinkan (Granted)";
  if (status === "denied") return "Ditolak (Denied)";
  if (status === "unsupported") return "Tidak Didukung di Web";
  if (status === "unavailable") return "Perlu Perangkat Fisik";
  return status || "Belum Diperiksa";
};

export default function NotifikasiScreen() {
  const [pushState, setPushState] = useState<PushRegistrationResult | null>(
    null,
  );
  const [registering, setRegistering] = useState<boolean>(true);
  const [copiedFeedback, setCopiedFeedback] = useState<boolean>(false);

  const [actionBusy, setActionBusy] = useState<boolean>(false);
  const [activeReminderId, setActiveReminderId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<ActionFeedback | null>(
    null,
  );

  const [lastNotification, setLastNotification] =
    useState<ForegroundNotificationLog | null>(null);

  useEffect(() => {
    let isActive = true;

    const initPushRegistration = async () => {
      const result = await registerForPushNotificationsAsync();
      if (isActive) {
        setPushState(result);
        setRegistering(false);
      }
    };

    void initPushRegistration();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    const subscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        const content = notification.request.content;
        const receivedAt = new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });

        setLastNotification({
          title: content.title ?? "(Tanpa Judul)",
          body: content.body ?? "(Tanpa Isi)",
          dataJson: JSON.stringify(content.data ?? {}, null, 2),
          receivedAt,
        });
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const handleRegisterPush = async () => {
    if (registering) return;
    setRegistering(true);
    setCopiedFeedback(false);

    try {
      const result = await registerForPushNotificationsAsync();
      setPushState(result);
    } finally {
      setRegistering(false);
    }
  };

  const handleCopyToken = async () => {
    if (!pushState?.token) return;
    await Clipboard.setStringAsync(pushState.token);
    setCopiedFeedback(true);
  };

  const handleSendInstantBooking = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionFeedback(null);

    try {
      const id = await sendBookingConfirmationNotification("PS5 Pro");
      setActionFeedback({
        type: "success",
        message: `Notifikasi konfirmasi booking instan berhasil dikirim (ID: ${id}).`,
      });
    } catch (err: unknown) {
      setActionFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal mengirim notifikasi booking instan.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleScheduleReminder5s = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionFeedback(null);

    try {
      const id = await scheduleReturnReminderNotification("PS5 Pro", 5);
      setActiveReminderId(id);
      setActionFeedback({
        type: "success",
        message: `Pengingat pengembalian PS5 Pro dijadwalkan 5 detik lagi (ID: ${id}).`,
      });
    } catch (err: unknown) {
      setActionFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menjadwalkan pengingat pengembalian.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleCancelActiveReminder = async () => {
    if (actionBusy || !activeReminderId) return;
    setActionBusy(true);
    setActionFeedback(null);

    const targetId = activeReminderId;
    try {
      await cancelNotificationById(targetId);
      setActiveReminderId(null);
      setActionFeedback({
        type: "success",
        message: `Hanya notifikasi dengan ID ${targetId} yang berhasil dibatalkan.`,
      });
    } catch (err: unknown) {
      setActionFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal membatalkan pengingat berdasarkan ID.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleScheduleDailyPromo = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionFeedback(null);

    try {
      const id = await scheduleDailyPromoNotification(10, 0);
      setActionFeedback({
        type: "success",
        message: `Alarm promo harian pukul 10:00 berhasil dijadwalkan (ID: ${id}).`,
      });
    } catch (err: unknown) {
      setActionFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menjadwalkan notifikasi promo harian.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleCancelAll = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    setActionFeedback(null);

    try {
      await cancelAllNotifications();
      setActiveReminderId(null);
      setActionFeedback({
        type: "success",
        message:
          "Seluruh jadwal notifikasi lokal berhasil dibersihkan dari perangkat.",
      });
    } catch (err: unknown) {
      setActionFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal membersihkan seluruh jadwal notifikasi.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const permissionGranted = pushState?.permissionStatus === "granted";

  return (
    <SafeAreaView style={styles.root} edges={["bottom"]}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIconWrap}>
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color="#0194F3"
                />
              </View>
              <View style={styles.cardHeaderText}>
                <Text style={styles.cardTitle}>
                  Status & Pendaftaran Token Push
                </Text>
                <Text style={styles.cardSubtitle}>
                  Registrasi ExponentPushToken untuk pengujian FCM V1
                </Text>
              </View>
            </View>

            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.statusBadge,
                  permissionGranted
                    ? styles.badgeSuccessBg
                    : styles.badgeNeutralBg,
                ]}
              >
                <Ionicons
                  name={
                    permissionGranted
                      ? "checkmark-circle-outline"
                      : "shield-outline"
                  }
                  size={14}
                  color={permissionGranted ? "#16A34A" : "#64748B"}
                />
                <Text
                  style={[
                    styles.statusBadgeText,
                    permissionGranted
                      ? styles.badgeSuccessText
                      : styles.badgeNeutralText,
                  ]}
                >
                  {registering
                    ? "Memeriksa Izin..."
                    : formatPermissionLabel(
                        pushState?.permissionStatus ?? "undetermined",
                      )}
                </Text>
              </View>

              <View style={[styles.statusBadge, styles.badgeBlueBg]}>
                <Ionicons
                  name={
                    pushState?.isPhysicalDevice
                      ? "phone-portrait-outline"
                      : "laptop-outline"
                  }
                  size={14}
                  color="#0194F3"
                />
                <Text style={[styles.statusBadgeText, styles.badgeBlueText]}>
                  {pushState?.isPhysicalDevice
                    ? "Perangkat Fisik"
                    : "Simulator atau Web"}
                </Text>
              </View>
            </View>

            {pushState?.token ? (
              <View style={styles.tokenSection}>
                <Text style={styles.fieldLabel}>ExponentPushToken</Text>
                <View style={styles.tokenBox}>
                  <Text style={styles.tokenText} selectable>
                    {pushState.token}
                  </Text>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleCopyToken}
                >
                  <Ionicons name="copy-outline" size={16} color="#0194F3" />
                  <Text style={styles.secondaryButtonText}>Salin Token</Text>
                </Pressable>

                {copiedFeedback && (
                  <View style={styles.inlineSuccessRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#16A34A"
                    />
                    <Text style={styles.inlineSuccessText}>
                      Token berhasil disalin
                    </Text>
                  </View>
                )}
              </View>
            ) : pushState?.error ? (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#DC2626"
                />
                <Text style={styles.errorText}>{pushState.error}</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                registering && styles.disabledBtn,
                pressed && styles.pressedScale,
              ]}
              onPress={handleRegisterPush}
              disabled={registering}
            >
              {registering ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>
                    Mendaftarkan Token...
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="refresh-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>
                    Daftarkan / Muat Ulang Token
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIconWrap}>
                <Ionicons name="alarm-outline" size={20} color="#0194F3" />
              </View>
              <View style={styles.cardHeaderText}>
                <Text style={styles.cardTitle}>
                  Uji Notifikasi Lokal & Terjadwal
                </Text>
                <Text style={styles.cardSubtitle}>
                  Simulasi instan, interval 5 detik, pembatalan by ID, dan promo
                  harian
                </Text>
              </View>
            </View>

            {actionFeedback && (
              <View
                style={
                  actionFeedback.type === "success"
                    ? styles.successBox
                    : styles.errorBox
                }
              >
                <Ionicons
                  name={
                    actionFeedback.type === "success"
                      ? "checkmark-circle"
                      : "alert-circle-outline"
                  }
                  size={18}
                  color={
                    actionFeedback.type === "success" ? "#16A34A" : "#DC2626"
                  }
                />
                <Text
                  style={
                    actionFeedback.type === "success"
                      ? styles.successText
                      : styles.errorText
                  }
                >
                  {actionFeedback.message}
                </Text>
              </View>
            )}

            {activeReminderId && (
              <View style={styles.activeIdBox}>
                <Text style={styles.activeIdLabel}>ID Pengingat Aktif</Text>
                <Text style={styles.activeIdValue} selectable>
                  {activeReminderId}
                </Text>
              </View>
            )}

            <View style={styles.buttonStack}>
              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  actionBusy && styles.disabledBtn,
                  pressed && styles.pressedScale,
                ]}
                onPress={handleSendInstantBooking}
                disabled={actionBusy}
              >
                <Ionicons name="flash-outline" size={17} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>
                  Kirim Konfirmasi Booking Instan
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  actionBusy && styles.disabledBtn,
                  pressed && styles.pressed,
                ]}
                onPress={handleScheduleReminder5s}
                disabled={actionBusy}
              >
                <Ionicons name="timer-outline" size={17} color="#0194F3" />
                <Text style={styles.secondaryButtonText}>
                  Jadwalkan Pengingat (5 Detik)
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.dangerSoftButton,
                  (actionBusy || !activeReminderId) && styles.disabledBtn,
                  pressed && styles.pressed,
                ]}
                onPress={handleCancelActiveReminder}
                disabled={actionBusy || !activeReminderId}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={17}
                  color="#DC2626"
                />
                <Text style={styles.dangerButtonText}>
                  Batalkan Pengingat Aktif (By ID)
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  actionBusy && styles.disabledBtn,
                  pressed && styles.pressed,
                ]}
                onPress={handleScheduleDailyPromo}
                disabled={actionBusy}
              >
                <Ionicons name="calendar-outline" size={17} color="#0194F3" />
                <Text style={styles.secondaryButtonText}>
                  Jadwalkan Promo Harian (10:00)
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.dangerOutlineButton,
                  actionBusy && styles.disabledBtn,
                  pressed && styles.pressed,
                ]}
                onPress={handleCancelAll}
                disabled={actionBusy}
              >
                <Ionicons name="trash-outline" size={17} color="#DC2626" />
                <Text style={styles.dangerButtonText}>
                  Bersihkan Semua Jadwal
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIconWrap}>
                <Ionicons name="terminal-outline" size={20} color="#0194F3" />
              </View>
              <View style={styles.cardHeaderText}>
                <Text style={styles.cardTitle}>
                  Log Notifikasi Foreground Terakhir
                </Text>
                <Text style={styles.cardSubtitle}>
                  Menangkap payload notifikasi lokal maupun push dari
                  expo.dev/notifications
                </Text>
              </View>
            </View>

            {lastNotification ? (
              <View style={styles.logBox}>
                <View style={styles.logRow}>
                  <Text style={styles.logLabel}>Waktu Masuk</Text>
                  <Text style={styles.logValue}>
                    {lastNotification.receivedAt}
                  </Text>
                </View>
                <View style={styles.logRow}>
                  <Text style={styles.logLabel}>Judul</Text>
                  <Text style={styles.logValue}>{lastNotification.title}</Text>
                </View>
                <View style={styles.logBlock}>
                  <Text style={styles.logLabel}>Isi Pesan</Text>
                  <Text style={styles.logBodyText}>
                    {lastNotification.body}
                  </Text>
                </View>
                <View style={styles.logBlock}>
                  <Text style={styles.logLabel}>Data Payload (JSON)</Text>
                  <View style={styles.codeBox}>
                    <Text style={styles.codeText} selectable>
                      {lastNotification.dataJson}
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.emptyLogBox}>
                <Ionicons
                  name="mail-open-outline"
                  size={24}
                  color="#64748B"
                />
                <Text style={styles.emptyLogText}>
                  Belum ada notifikasi yang masuk saat layar aktif. Kirim
                  notifikasi uji di atas atau melalui expo.dev/notifications.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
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
    paddingBottom: 28,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 680,
    gap: 14,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E293B",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 17,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeSuccessBg: {
    backgroundColor: "#DCFCE7",
  },
  badgeSuccessText: {
    color: "#16A34A",
  },
  badgeNeutralBg: {
    backgroundColor: "#F1F5F9",
  },
  badgeNeutralText: {
    color: "#64748B",
  },
  badgeBlueBg: {
    backgroundColor: "#EFF6FF",
  },
  badgeBlueText: {
    color: "#0194F3",
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  tokenSection: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  tokenBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
  },
  tokenText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1E293B",
    lineHeight: 18,
  },
  inlineSuccessRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  inlineSuccessText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#16A34A",
  },
  activeIdBox: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  activeIdLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0194F3",
  },
  activeIdValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E293B",
  },
  buttonStack: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: "#0194F3",
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  secondaryButton: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  secondaryButtonText: {
    color: "#0194F3",
    fontSize: 13,
    fontWeight: "700",
  },
  dangerSoftButton: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  dangerOutlineButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DC2626",
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  dangerButtonText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },
  successBox: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  successText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#16A34A",
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#DC2626",
    lineHeight: 18,
  },
  logBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  logRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  logBlock: {
    gap: 4,
  },
  logLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
  },
  logValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E293B",
    flexShrink: 1,
    textAlign: "right",
  },
  logBodyText: {
    fontSize: 13,
    color: "#1E293B",
    lineHeight: 19,
  },
  codeBox: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 10,
  },
  codeText: {
    fontSize: 12,
    color: "#1E293B",
    lineHeight: 18,
  },
  emptyLogBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    gap: 8,
  },
  emptyLogText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 18,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

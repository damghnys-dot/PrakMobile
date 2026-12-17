import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BookingForm, { BookingData } from "../../components/BookingForm";
import { DAFTAR_PAKET } from "../../constants/rental";
import { useAuth } from "../../context/AuthContext";
import { useRental } from "../../context/RentalContext";
import { createBooking, parseDurasiHari } from "../../services/bookingService";
import {
  saveBookingNotificationId,
  scheduleReturnReminderNotification,
  sendBookingConfirmationNotification,
} from "../../services/notificationService";
import { PaketRental } from "../../types/rental";

const formatRupiah = (angka: number): string =>
  `Rp ${angka.toLocaleString("id-ID")}`;

export default function BookingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { selectedPaket, setSelectedPaket } = useRental();

  const [bookingResult, setBookingResult] = useState<BookingData | null>(null);
  const [savingBooking, setSavingBooking] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cloudSaved, setCloudSaved] = useState<boolean>(false);

  const handleSelectPaket = (paket: PaketRental) => {
    setSelectedPaket(paket);
  };

  const handleBookingSuccess = async (data: BookingData) => {
    setSaveError(null);
    setCloudSaved(false);
    setBookingResult(data);

    if (!user) {
      setSaveError("Sesi pengguna tidak ditemukan. Silakan masuk kembali.");
      return;
    }

    setSavingBooking(true);
    try {
      const createdBooking = await createBooking({
        userId: user.id,
        paketNama: data.paket.namaPaket,
        durasiHari: data.durasiHari ?? parseDurasiHari(data.paket.durasi),
        totalHarga: data.totalHarga ?? data.paket.harga,
      });
      setCloudSaved(true);

      try {
        await sendBookingConfirmationNotification(createdBooking.paket_nama);
        const reminderId = await scheduleReturnReminderNotification(
          createdBooking.paket_nama,
          15,
        );
        saveBookingNotificationId(createdBooking.id, reminderId);
      } catch {
        // Error notifikasi lokal tidak boleh menggagalkan booking yang sudah tersimpan
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pesanan ke database cloud.";
      setSaveError(msg);
    } finally {
      setSavingBooking(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 36) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {bookingResult ? (
          <View style={styles.resultWrapper}>
            <View style={styles.successCard}>
              {savingBooking ? (
                <>
                  <View style={styles.loadingIconCircle}>
                    <ActivityIndicator size="large" color="#0194F3" />
                  </View>
                  <Text style={styles.successTitle}>Menyimpan Pesanan...</Text>
                  <Text style={styles.successSubtitle}>
                    Mohon tunggu, sedang mengirim data pesanan ke server.
                  </Text>
                </>
              ) : saveError ? (
                <>
                  <View style={styles.errorIconCircle}>
                    <Ionicons name="alert-circle" size={44} color="#DC2626" />
                  </View>
                  <Text style={styles.errorTitle}>Booking Gagal Disimpan</Text>
                  <Text style={styles.successSubtitle}>
                    Pesanan gagal disimpan ke database. Silakan coba lagi.
                  </Text>
                  <View style={styles.errorBanner}>
                    <Ionicons name="warning-outline" size={18} color="#DC2626" />
                    <Text style={styles.errorBannerText}>{saveError}</Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.successIconCircle}>
                    <Ionicons
                      name="checkmark-circle"
                      size={44}
                      color="#16A34A"
                    />
                  </View>
                  <Text style={styles.successTitle}>
                    Booking Berhasil Dibuat
                  </Text>
                  <Text style={styles.successSubtitle}>
                    Detail pesanan rental Anda telah tercatat.
                  </Text>
                  {cloudSaved && (
                    <View style={styles.cloudSavedBanner}>
                      <Ionicons name="cloud-done" size={18} color="#15803D" />
                      <Text style={styles.cloudSavedText}>
                        Pesanan tersimpan di akun cloud Anda.
                      </Text>
                    </View>
                  )}
                </>
              )}

              <View style={styles.detailBox}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Penyewa</Text>
                  <Text style={styles.detailValue}>{bookingResult.nama}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>WhatsApp</Text>
                  <Text style={styles.detailValue}>
                    {bookingResult.whatsapp}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Paket</Text>
                  <Text style={styles.detailValue} numberOfLines={1}>
                    {bookingResult.paket.namaPaket}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Mulai Sewa</Text>
                  <Text style={styles.detailValue}>
                    {bookingResult.tanggal}
                  </Text>
                </View>
                {bookingResult.batasPengembalian && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tanggal Kembali</Text>
                    <Text style={styles.detailValue}>
                      {bookingResult.batasPengembalian}
                    </Text>
                  </View>
                )}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Durasi</Text>
                  <Text style={styles.detailValue}>
                    {bookingResult.durasiHari
                      ? `${bookingResult.durasiHari} Hari`
                      : bookingResult.paket.durasi}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Pembayaran</Text>
                  <Text style={styles.totalPrice}>
                    {formatRupiah(
                      bookingResult.totalHarga ?? bookingResult.paket.harga,
                    )}
                  </Text>
                </View>
              </View>

              <View style={styles.actionGroup}>
                {saveError && !savingBooking ? (
                  <>
                    <Pressable
                      style={({ pressed }) => [
                        styles.retryButton,
                        pressed && styles.pressedScale,
                      ]}
                      onPress={() => handleBookingSuccess(bookingResult)}
                    >
                      <Ionicons
                        name="refresh-outline"
                        size={18}
                        color="#FFFFFF"
                      />
                      <Text style={styles.primaryButtonText}>Coba Lagi</Text>
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => {
                        setBookingResult(null);
                        setSaveError(null);
                        setCloudSaved(false);
                      }}
                    >
                      <Ionicons
                        name="arrow-back-outline"
                        size={18}
                        color="#0071DC"
                      />
                      <Text style={styles.secondaryButtonText}>
                        Kembali ke Form
                      </Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Pressable
                      style={({ pressed }) => [
                        styles.primaryButton,
                        savingBooking && styles.disabledButton,
                        pressed && styles.pressedScale,
                      ]}
                      onPress={() => router.replace("/(app)/(tabs)/pesanan")}
                      disabled={savingBooking}
                    >
                      <Ionicons
                        name="receipt-outline"
                        size={18}
                        color="#FFFFFF"
                      />
                      <Text style={styles.primaryButtonText}>
                        Lihat Pesanan Saya
                      </Text>
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        savingBooking && styles.disabledButton,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => router.replace("/(app)/(tabs)")}
                      disabled={savingBooking}
                    >
                      <Ionicons name="home-outline" size={18} color="#0071DC" />
                      <Text style={styles.secondaryButtonText}>
                        Kembali ke Beranda
                      </Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>
          </View>
        ) : (
          <BookingForm
            daftarPaket={DAFTAR_PAKET}
            selectedPaket={selectedPaket}
            onSelectPaket={handleSelectPaket}
            onBookingSuccess={handleBookingSuccess}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
    flexGrow: 1,
  },
  resultWrapper: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  loadingIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 999,
    backgroundColor: "#EBF5FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  errorIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 999,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#DC2626",
    textAlign: "center",
  },
  successSubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  cloudSavedBanner: {
    width: "100%",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  cloudSavedText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#15803D",
  },
  errorBanner: {
    width: "100%",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  errorBannerText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#DC2626",
    flex: 1,
  },
  detailBox: {
    width: "100%",
    backgroundColor: "#F4F6F9",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 18,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    gap: 10,
  },
  detailLabel: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 13,
    color: "#0F172A",
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "right",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
    marginTop: 8,
    paddingTop: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  totalPrice: {
    fontSize: 17,
    fontWeight: "900",
    color: "#FF5E1F",
  },
  actionGroup: {
    width: "100%",
    gap: 10,
  },
  primaryButton: {
    backgroundColor: "#0194F3",
    borderRadius: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  retryButton: {
    backgroundColor: "#DC2626",
    borderRadius: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryButton: {
    backgroundColor: "#EBF5FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  secondaryButtonText: {
    color: "#0071DC",
    fontSize: 14,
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

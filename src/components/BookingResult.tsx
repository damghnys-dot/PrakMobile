import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { hitungBatasPengembalian } from "../utils/rentalDate";
import { BookingData } from "./BookingForm";

interface BookingResultProps {
  bookingData: BookingData | null;
  onViewHistory?: () => void;
}

export default function BookingResult({
  bookingData,
  onViewHistory,
}: BookingResultProps) {
  const [status, setStatus] = useState("Menunggu Konfirmasi");
  const [copied, setCopied] = useState(false);

  const formatRupiah = (angka: number) => {
    return `Rp ${angka.toLocaleString("id-ID")}`;
  };

  const deadlineText = bookingData
    ? bookingData.batasPengembalian ||
      hitungBatasPengembalian(bookingData.tanggal, bookingData.paket.durasi)
    : null;

  const handleKonfirmasi = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setStatus("Booking Dikonfirmasi");
    alert("Booking berhasil dikonfirmasi!");
  };

  const handleCopyRingkasan = async () => {
    if (!bookingData) return;

    const totalBayar = formatRupiah(
      bookingData.totalHarga ?? bookingData.paket.harga
    );
    const durasiText = bookingData.durasiHari
      ? `${bookingData.durasiHari} Hari`
      : bookingData.paket.durasi;

    const ringkasanText = [
      `=== DETAIL BOOKING RENTAL PS ===`,
      `Nama Penyewa : ${bookingData.nama}`,
      `No. WhatsApp : ${bookingData.whatsapp}`,
      `Paket        : ${bookingData.paket.namaPaket} (${bookingData.paket.konsol})`,
      `Durasi       : ${durasiText}`,
      `Tanggal Sewa : ${bookingData.tanggal}`,
      deadlineText ? `Batas Kembali: ${deadlineText}` : null,
      bookingData.catatan ? `Catatan      : ${bookingData.catatan}` : null,
      `Total Bayar  : ${totalBayar}`,
      `Status       : ${status}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await Clipboard.setStringAsync(ringkasanText);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCopied(true);
      Alert.alert(
        "Berhasil Disalin",
        "Detail pemesanan berhasil disalin ke clipboard perangkat."
      );
      setTimeout(() => setCopied(false), 3000);
    } catch {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Gagal", "Tidak dapat menyalin detail pemesanan.");
    }
  };

  if (!bookingData) {
    return (
      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Booking Result</Text>

        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBadge}>
            <Text style={styles.emptyIconText}>PS</Text>
          </View>

          <Text style={styles.emptyTitle}>Belum Ada Booking</Text>

          <Text style={styles.emptyText}>
            Silakan isi form pemesanan terlebih dahulu.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Booking Result</Text>

      <View style={styles.resultCard}>
        <View style={styles.successContainer}>
          <View style={styles.successIconContainer}>
            <Text style={styles.successIcon}>✓</Text>
          </View>

          <View style={styles.successTextContainer}>
            <Text style={styles.successTitle}>Booking Berhasil!</Text>

            <Text style={styles.successSubtitle}>
              Pesanan kamu berhasil dibuat
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailHeaderRow}>
          <Text style={styles.detailTitle}>Detail Pemesanan</Text>

          <TouchableOpacity
            style={[styles.copyButton, copied && styles.copyButtonSuccess]}
            onPress={handleCopyRingkasan}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.copyButtonText,
                copied && styles.copyButtonTextSuccess,
              ]}
            >
              {copied ? "✓ Tersalin" : "Salin Detail"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Nama Penyewa</Text>
          <Text style={styles.detailValue}>{bookingData.nama}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>No. WhatsApp</Text>
          <Text style={styles.detailValue}>{bookingData.whatsapp}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Paket</Text>
          <Text style={styles.detailValue}>{bookingData.paket.namaPaket}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Konsol</Text>
          <Text style={styles.detailValue}>{bookingData.paket.konsol}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Durasi</Text>
          <Text style={styles.detailValue}>
            {bookingData.durasiHari
              ? `${bookingData.durasiHari} Hari`
              : bookingData.paket.durasi}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Tanggal Sewa</Text>
          <Text style={styles.detailValue}>{bookingData.tanggal}</Text>
        </View>

        {deadlineText && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Batas Pengembalian</Text>
            <Text style={[styles.detailValue, styles.deadlineToReturn]}>
              {deadlineText}
            </Text>
          </View>
        )}

        {bookingData.catatan !== "" && (
          <View style={styles.noteContainer}>
            <Text style={styles.noteLabel}>Catatan</Text>
            <Text style={styles.noteText}>{bookingData.catatan}</Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Pembayaran</Text>
          <Text style={styles.totalPrice}>
            {formatRupiah(bookingData.totalHarga ?? bookingData.paket.harga)}
          </Text>
        </View>

        <View
          style={[
            styles.statusContainer,
            status === "Booking Dikonfirmasi" && styles.statusConfirmed,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              status === "Booking Dikonfirmasi" && styles.statusTextConfirmed,
            ]}
          >
            ● {status}
          </Text>
        </View>

        {status === "Menunggu Konfirmasi" ? (
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={handleKonfirmasi}
            activeOpacity={0.85}
          >
            <Text style={styles.confirmButtonText}>✓ Konfirmasi Booking</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.confirmedButton}>
            <Text style={styles.confirmedButtonText}>
              ✓ Booking Telah Dikonfirmasi
            </Text>
          </View>
        )}

        {onViewHistory && (
          <TouchableOpacity
            style={styles.historyButton}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onViewHistory();
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.historyButtonText}>Lihat Riwayat Pesanan</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 16,
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 30,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  emptyIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#00439C",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  emptyIconText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1,
  },

  emptyTitle: {
    color: "#0F172A",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 6,
  },

  emptyText: {
    color: "#475569",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },

  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  successContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  successIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  successIcon: {
    color: "#16A34A",
    fontSize: 22,
    fontWeight: "900",
  },

  successTextContainer: {
    flex: 1,
  },

  successTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 3,
  },

  successSubtitle: {
    fontSize: 13,
    color: "#475569",
  },

  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 16,
  },

  detailHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  detailTitle: {
    color: "#0071DC",
    fontSize: 13,
    fontWeight: "700",
  },

  copyButton: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },

  copyButtonSuccess: {
    backgroundColor: "#DCFCE7",
    borderColor: "#86EFAC",
  },

  copyButtonText: {
    color: "#00439C",
    fontSize: 11,
    fontWeight: "700",
  },

  copyButtonTextSuccess: {
    color: "#15803D",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },

  detailLabel: {
    fontSize: 13,
    color: "#475569",
    flex: 1,
  },

  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
    flex: 1.5,
    textAlign: "right",
  },

  deadlineToReturn: {
    color: "#00439C",
    fontWeight: "800",
  },

  noteContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 10,
    marginTop: 4,
  },

  noteLabel: {
    color: "#475569",
    fontSize: 11,
    marginBottom: 2,
  },

  noteText: {
    color: "#0F172A",
    fontSize: 12,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },

  totalPrice: {
    fontSize: 20,
    fontWeight: "900",
    color: "#00439C",
  },

  statusContainer: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 14,
  },

  statusConfirmed: {
    backgroundColor: "#DCFCE7",
    borderColor: "#BBF7D0",
  },

  statusText: {
    color: "#D97706",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },

  statusTextConfirmed: {
    color: "#15803D",
  },

  confirmButton: {
    backgroundColor: "#0071DC",
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: "center",
  },

  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  confirmedButton: {
    backgroundColor: "#16A34A",
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: "center",
  },

  confirmedButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  historyButton: {
    marginTop: 10,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  historyButtonText: {
    color: "#003087",
    fontSize: 14,
    fontWeight: "800",
  },
});
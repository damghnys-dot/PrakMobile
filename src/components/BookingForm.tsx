import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { parseDurasiHari } from "../services/bookingService";
import {
  addBookingReminderToCalendar,
  CalendarReminderResult,
} from "../services/calendarService";
import { PaketRental } from "../types/rental";
import { formatTanggalIndonesia } from "../utils/rentalDate";
import DateRangeCalendarModal, {
  addDays,
  calculateDurationDays,
  formatShortDateWithYear,
  startOfDay,
} from "./DateRangeCalendarModal";

const getDailyRate = (paket: PaketRental): number => {
  const paketDays = parseDurasiHari(paket.durasi);
  return paketDays > 1 ? Math.round(paket.harga / paketDays) : paket.harga;
};

export type { PaketRental };

export type BookingData = {
  nama: string;
  whatsapp: string;
  paket: PaketRental;
  tanggal: string;
  catatan: string;
  batasPengembalian?: string;
  durasiHari?: number;
  totalHarga?: number;
};

interface BookingFormProps {
  daftarPaket: PaketRental[];
  selectedPaket?: PaketRental | null;
  onSelectPaket?: (paket: PaketRental) => void;
  onBookingSuccess: (data: BookingData) => void;
}

export default function BookingForm({
  daftarPaket,
  selectedPaket,
  onSelectPaket,
  onBookingSuccess,
}: BookingFormProps) {
  const [nama, setNama] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [startDate, setStartDate] = useState<Date>(() =>
    startOfDay(new Date()),
  );
  const [endDate, setEndDate] = useState<Date>(() =>
    addDays(startOfDay(new Date()), 1),
  );
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [calendarSaving, setCalendarSaving] = useState<boolean>(false);
  const [calendarResult, setCalendarResult] =
    useState<CalendarReminderResult | null>(null);
  const [catatan, setCatatan] = useState("");
  const [alamat, setAlamat] = useState("");

  const [paketTerpilih, setPaketTerpilih] = useState<PaketRental | null>(
    selectedPaket ?? null,
  );

  const [showPaket, setShowPaket] = useState(false);

  const [error, setError] = useState("");
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [locationLoading, setLocationLoading] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const handleGetLocation = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLocationError(null);
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setLocationError(
          "Izin akses lokasi ditolak. Aktifkan izin lokasi di pengaturan perangkat untuk mengambil koordinat GPS.",
        );
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({});
      setLocation(currentPosition);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: unknown) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengambil lokasi perangkat. Pastikan GPS aktif.";
      setLocationError(msg);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleClearLocation = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLocation(null);
    setLocationError(null);
  };

  const durasiHari = calculateDurationDays(startDate, endDate);
  const formattedStartDate = formatTanggalIndonesia(startDate);
  const formattedEndDate = formatTanggalIndonesia(endDate);
  const tarifPerHari = paketTerpilih ? getDailyRate(paketTerpilih) : 0;
  const estimasiTotalHarga = paketTerpilih ? tarifPerHari * durasiHari : 0;

  const handleApplyDateRange = async (nextStart: Date, nextEnd: Date) => {
    await Haptics.selectionAsync();
    setStartDate(startOfDay(nextStart));
    setEndDate(startOfDay(nextEnd));
    setCalendarResult(null);
    setShowDatePicker(false);
  };

  const handleSaveCalendarReminder = async () => {
    if (calendarSaving) return;

    if (!paketTerpilih) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setCalendarResult({
        success: false,
        message: "Pilih paket rental terlebih dahulu sebelum menyimpan pengingat.",
      });
      return;
    }

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCalendarSaving(true);
    setCalendarResult(null);
    try {
      const result = await addBookingReminderToCalendar({
        paket_nama: paketTerpilih.namaPaket,
        durasi_hari: durasiHari,
        created_at: startDate.toISOString(),
        total_harga: estimasiTotalHarga,
      });
      setCalendarResult(result);
      if (result.success) {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (err: unknown) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCalendarResult({
        success: false,
        message:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan pengingat ke kalender perangkat.",
      });
    } finally {
      setCalendarSaving(false);
    }
  };

  useEffect(() => {
    if (selectedPaket) {
      setPaketTerpilih(selectedPaket);
      setShowPaket(false);
      setError("");
    } else if (selectedPaket === null) {
      setPaketTerpilih(null);
    }
  }, [selectedPaket]);

  const formatRupiah = (angka: number) => {
    return `Rp ${angka.toLocaleString("id-ID")}`;
  };

  const handlePilihPaket = async (paket: PaketRental) => {
    await Haptics.selectionAsync();
    setPaketTerpilih(paket);
    setShowPaket(false);
    setError("");
    onSelectPaket?.(paket);
  };

  const handleBooking = async () => {
    if (nama.trim() === "") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Nama penyewa wajib diisi.");
      return;
    }

    if (whatsapp.trim() === "") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (paketTerpilih === null) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Silakan pilih paket rental terlebih dahulu.");
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const bookingData: BookingData = {
      nama,
      whatsapp,
      paket: paketTerpilih,
      tanggal: formattedStartDate,
      catatan,
      batasPengembalian: formattedEndDate,
      durasiHari,
      totalHarga: estimasiTotalHarga,
    };

    onBookingSuccess(bookingData);
    setError("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Booking Rental</Text>

      <Text style={styles.sectionSubtitle}>
        Isi data pemesanan untuk menyewa PlayStation
      </Text>

      <View style={styles.formCard}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nama Penyewa</Text>

          <TextInput
            style={styles.input}
            placeholder="Masukkan nama"
            placeholderTextColor="#94A3B8"
            value={nama}
            onChangeText={setNama}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nomor WhatsApp</Text>

          <TextInput
            style={styles.input}
            placeholder="Contoh: 081234567890"
            placeholderTextColor="#94A3B8"
            value={whatsapp}
            onChangeText={setWhatsapp}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Alamat</Text>

          <TextInput
            style={styles.input}
            placeholder="Alamat"
            placeholderTextColor="#94A3B8"
            value={alamat}
            onChangeText={setAlamat}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pilih Paket Rental</Text>

          <TouchableOpacity
            style={styles.selectButton}
            onPress={async () => {
              await Haptics.selectionAsync();
              setShowPaket(!showPaket);
            }}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.selectText,
                !paketTerpilih && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {paketTerpilih
                ? `${paketTerpilih.namaPaket} - ${formatRupiah(paketTerpilih.harga)}`
                : "Pilih paket rental"}
            </Text>

            <Text style={styles.arrow}>{showPaket ? "▲" : "▼"}</Text>
          </TouchableOpacity>

          {showPaket && (
            <View style={styles.packageList}>
              {daftarPaket.map((paket) => {
                const isSelected = paketTerpilih?.id === paket.id;

                return (
                  <TouchableOpacity
                    key={paket.id}
                    style={[
                      styles.packageItem,
                      isSelected && styles.packageItemSelected,
                    ]}
                    onPress={() => handlePilihPaket(paket)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.packageInfo}>
                      <Text style={styles.packageName}>{paket.namaPaket}</Text>

                      <Text style={styles.packageDetail}>
                        {paket.konsol} • {paket.durasi}
                      </Text>
                    </View>

                    <Text style={styles.packagePrice}>
                      {formatRupiah(paket.harga)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {paketTerpilih && (
          <View style={styles.selectedPackage}>
            <View style={styles.selectedHeader}>
              <Text style={styles.selectedTitle}>Paket Dipilih</Text>

              <View style={styles.consoleBadge}>
                <Text style={styles.consoleText}>{paketTerpilih.konsol}</Text>
              </View>
            </View>

            <Text style={styles.selectedPackageName}>
              {paketTerpilih.namaPaket}
            </Text>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Harga</Text>

              <Text style={styles.priceValue}>
                {formatRupiah(paketTerpilih.harga)}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Durasi</Text>

              <Text style={styles.durationValue}>{paketTerpilih.durasi}</Text>
            </View>
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Jadwal Sewa</Text>

          <Pressable
            style={styles.scheduleCard}
            onPress={async () => {
              await Haptics.selectionAsync();
              setShowDatePicker(true);
            }}
          >
            <View style={styles.scheduleSide}>
              <Text style={styles.scheduleSideLabel}>Mulai Sewa</Text>
              <Text style={styles.scheduleSideDate} numberOfLines={1}>
                {formatShortDateWithYear(startDate)}
              </Text>
            </View>

            <View style={styles.scheduleDurationBadge}>
              <Text style={styles.scheduleDurationText}>
                {durasiHari} hari
              </Text>
            </View>

            <View style={styles.scheduleSideRight}>
              <Text style={styles.scheduleSideLabel}>Tanggal Kembali</Text>
              <Text style={styles.scheduleSideDate} numberOfLines={1}>
                {formatShortDateWithYear(endDate)}
              </Text>
            </View>
          </Pressable>

          <DateRangeCalendarModal
            visible={showDatePicker}
            initialStartDate={startDate}
            initialEndDate={endDate}
            onClose={() => setShowDatePicker(false)}
            onApply={handleApplyDateRange}
          />

          <View style={styles.priceEstimateCard}>
            <View style={styles.priceEstimateHeader}>
              <Text style={styles.priceEstimateLabel}>
                Estimasi Total Harga
              </Text>
              <Text style={styles.priceEstimateValue}>
                {paketTerpilih
                  ? formatRupiah(estimasiTotalHarga)
                  : "Pilih paket dahulu"}
              </Text>
            </View>
            {paketTerpilih && (
              <Text style={styles.priceEstimateBreakdown}>
                {durasiHari} hari x {formatRupiah(tarifPerHari)} / hari (
                {paketTerpilih.namaPaket})
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.calendarReminderButton,
              calendarSaving && styles.locationButtonDisabled,
            ]}
            onPress={handleSaveCalendarReminder}
            disabled={calendarSaving}
            activeOpacity={0.85}
          >
            {calendarSaving ? (
              <View style={styles.locationLoadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.calendarReminderButtonText}>
                  Menyimpan ke Kalender...
                </Text>
              </View>
            ) : (
              <Text style={styles.calendarReminderButtonText}>
                Simpan Pengingat ke Kalender HP
              </Text>
            )}
          </TouchableOpacity>

          {calendarResult && (
            <Text
              style={
                calendarResult.success
                  ? styles.calendarSuccessText
                  : styles.locationErrorText
              }
            >
              {calendarResult.message}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Catatan Tambahan</Text>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Contoh: Minta 2 stik tambahan"
            placeholderTextColor="#94A3B8"
            value={catatan}
            onChangeText={setCatatan}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Lokasi Pengantaran PS (GPS)</Text>

          <TouchableOpacity
            style={[
              styles.locationButton,
              locationLoading && styles.locationButtonDisabled,
            ]}
            onPress={handleGetLocation}
            disabled={locationLoading}
            activeOpacity={0.85}
          >
            {locationLoading ? (
              <View style={styles.locationLoadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.locationButtonText}>
                  Mengambil Lokasi...
                </Text>
              </View>
            ) : (
              <Text style={styles.locationButtonText}>
                Ambil Lokasi Saat Ini
              </Text>
            )}
          </TouchableOpacity>

          {locationError && (
            <Text style={styles.locationErrorText}>{locationError}</Text>
          )}

          {location && (
            <View style={styles.locationCard}>
              <View style={styles.locationCardHeader}>
                <Text style={styles.locationCardTitle}>
                  Koordinat Pengantaran Tersimpan
                </Text>
                <TouchableOpacity
                  style={styles.clearLocationButton}
                  onPress={handleClearLocation}
                  activeOpacity={0.8}
                >
                  <Text style={styles.clearLocationText}>Hapus Lokasi</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.locationMetaRow}>
                <Text style={styles.locationMetaLabel}>Latitude</Text>
                <Text style={styles.locationMetaValue}>
                  {location.coords.latitude.toFixed(6)}
                </Text>
              </View>

              <View style={styles.locationMetaRow}>
                <Text style={styles.locationMetaLabel}>Longitude</Text>
                <Text style={styles.locationMetaValue}>
                  {location.coords.longitude.toFixed(6)}
                </Text>
              </View>

              <View style={styles.locationMetaRow}>
                <Text style={styles.locationMetaLabel}>Akurasi</Text>
                <Text style={styles.locationMetaValue}>
                  {location.coords.accuracy !== null
                    ? `${Math.round(location.coords.accuracy)} meter`
                    : "Tidak tersedia"}
                </Text>
              </View>
            </View>
          )}
        </View>

        {error !== "" && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.bookingButton}
          onPress={handleBooking}
          activeOpacity={0.85}
        >
          <Text style={styles.bookingButtonText}>Booking Sekarang</Text>
        </TouchableOpacity>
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
    marginBottom: 6,
  },

  sectionSubtitle: {
    fontSize: 13,
    color: "#475569",
    textAlign: "center",
    marginBottom: 20,
  },

  formCard: {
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

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#0F172A",
    fontSize: 13,
  },

  textArea: {
    minHeight: 80,
  },

  selectButton: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  selectText: {
    color: "#0F172A",
    fontSize: 13,
    flex: 1,
    marginRight: 10,
  },

  placeholderText: {
    color: "#94A3B8",
  },

  arrow: {
    color: "#0071DC",
    fontSize: 12,
  },

  packageList: {
    marginTop: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },

  packageItem: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  packageItemSelected: {
    backgroundColor: "#E0F2FE",
  },

  packageInfo: {
    flex: 1,
    marginRight: 10,
  },

  packageName: {
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },

  packageDetail: {
    color: "#475569",
    fontSize: 11,
  },

  packagePrice: {
    color: "#00439C",
    fontSize: 13,
    fontWeight: "800",
  },

  selectedPackage: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
  },

  selectedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  selectedTitle: {
    color: "#0071DC",
    fontSize: 11,
    fontWeight: "700",
  },

  consoleBadge: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  consoleText: {
    color: "#0369A1",
    fontSize: 10,
    fontWeight: "800",
  },

  selectedPackageName: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 10,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },

  priceLabel: {
    color: "#475569",
    fontSize: 12,
  },

  priceValue: {
    color: "#00439C",
    fontSize: 16,
    fontWeight: "900",
  },

  durationValue: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "600",
  },

  scheduleCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  scheduleSide: {
    flex: 1,
  },

  scheduleSideRight: {
    flex: 1,
    alignItems: "flex-end",
  },

  scheduleSideLabel: {
    fontSize: 11,
    color: "#64748B",
    marginBottom: 3,
  },

  scheduleSideDate: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },

  scheduleDurationBadge: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginHorizontal: 8,
  },

  scheduleDurationText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#1D4ED8",
  },

  priceEstimateCard: {
    marginTop: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 12,
  },

  priceEstimateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  priceEstimateLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },

  priceEstimateValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#00439C",
  },

  priceEstimateBreakdown: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },

  calendarReminderButton: {
    marginTop: 10,
    backgroundColor: "#0F172A",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  calendarReminderButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  calendarSuccessText: {
    color: "#15803D",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
  },

  errorContainer: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
  },

  bookingButton: {
    backgroundColor: "#0071DC",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  bookingButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  locationButton: {
    backgroundColor: "#003087",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  locationButtonDisabled: {
    opacity: 0.7,
  },

  locationLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  locationButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  locationErrorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 17,
  },

  locationCard: {
    marginTop: 10,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    padding: 12,
  },

  locationCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },

  locationCardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#003087",
    flex: 1,
  },

  clearLocationButton: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },

  clearLocationText: {
    color: "#B91C1C",
    fontSize: 11,
    fontWeight: "700",
  },

  locationMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },

  locationMetaLabel: {
    fontSize: 12,
    color: "#475569",
  },

  locationMetaValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
});
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  addBookingReminderToCalendar,
  CalendarReminderResult,
} from "../services/calendarService";
import { PaketRental } from "../types/rental";
import { formatTanggalIndonesia } from "../utils/rentalDate";
import DateRangeCalendarModal, {
  addDays,
  calculateDurationDays,
  startOfDay,
} from "./DateRangeCalendarModal";

const BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const formatCompactDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = BULAN_SINGKAT[date.getMonth()];
  return `${day} ${month} ${date.getFullYear()}`;
};

const safeImpact = async (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS === "web") return;
  try {
    await Haptics.impactAsync(style);
  } catch {
    // ignore unsupported device haptics
  }
};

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
    await safeImpact(Haptics.ImpactFeedbackStyle.Light);
    setLocationError(null);
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        await safeNotify(Haptics.NotificationFeedbackType.Error);
        setLocationError(
          "Izin akses lokasi ditolak. Aktifkan izin lokasi di pengaturan perangkat untuk mengambil koordinat GPS.",
        );
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({});
      setLocation(currentPosition);
      await safeNotify(Haptics.NotificationFeedbackType.Success);
    } catch (err: unknown) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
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
    await safeImpact(Haptics.ImpactFeedbackStyle.Light);
    setLocation(null);
    setLocationError(null);
  };

  const durasiHari = calculateDurationDays(startDate, endDate);
  const formattedStartDate = formatTanggalIndonesia(startDate);
  const formattedEndDate = formatTanggalIndonesia(endDate);
  const tarifPerHari = paketTerpilih ? paketTerpilih.harga : 0;
  const estimasiTotalHarga = paketTerpilih
    ? paketTerpilih.harga * durasiHari
    : 0;

  const handleApplyDateRange = async (nextStart: Date, nextEnd: Date) => {
    await safeSelection();
    setStartDate(startOfDay(nextStart));
    setEndDate(startOfDay(nextEnd));
    setCalendarResult(null);
    setShowDatePicker(false);
  };

  const handleSaveCalendarReminder = async () => {
    if (calendarSaving) return;

    if (!paketTerpilih) {
      await safeNotify(Haptics.NotificationFeedbackType.Warning);
      setCalendarResult({
        success: false,
        message:
          "Pilih paket rental terlebih dahulu sebelum menyimpan pengingat.",
      });
      return;
    }

    await safeImpact(Haptics.ImpactFeedbackStyle.Light);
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
      await safeNotify(
        result.success
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error,
      );
    } catch (err: unknown) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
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
    await safeSelection();
    setPaketTerpilih(paket);
    setShowPaket(false);
    setError("");
    onSelectPaket?.(paket);
  };

  const handleBooking = async () => {
    if (nama.trim() === "") {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setError("Nama penyewa wajib diisi.");
      return;
    }

    if (whatsapp.trim() === "") {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (paketTerpilih === null) {
      await safeNotify(Haptics.NotificationFeedbackType.Error);
      setError("Silakan pilih paket rental terlebih dahulu.");
      return;
    }

    await safeImpact(Haptics.ImpactFeedbackStyle.Medium);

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
      <View style={styles.sectionCards}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons name="game-controller-outline" size={18} color="#0194F3" />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Paket & Jadwal Sewa</Text>
              <Text style={styles.cardSubtitle}>
                Pilih konsol serta rentang tanggal penyewaan
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pilih Paket Rental</Text>
            <Pressable
              style={({ pressed }) => [
                styles.selectButton,
                showPaket && styles.selectButtonOpen,
                pressed && styles.pressed,
              ]}
              onPress={() => setShowPaket((prev) => !prev)}
            >
              <View style={styles.selectButtonLeft}>
                {paketTerpilih?.konsol === "Nintendo" ? (
                  <MaterialCommunityIcons
                    name="nintendo-switch"
                    size={18}
                    color="#0194F3"
                  />
                ) : paketTerpilih?.konsol === "Xbox" ? (
                  <MaterialCommunityIcons
                    name="microsoft-xbox"
                    size={18}
                    color="#0194F3"
                  />
                ) : paketTerpilih ? (
                  <MaterialCommunityIcons
                    name="sony-playstation"
                    size={20}
                    color="#0194F3"
                  />
                ) : (
                  <Ionicons
                    name="hardware-chip-outline"
                    size={18}
                    color="#64748B"
                  />
                )}
                <Text
                  style={
                    paketTerpilih
                      ? styles.selectTextActive
                      : styles.selectPlaceholder
                  }
                  numberOfLines={1}
                >
                  {paketTerpilih
                    ? `${paketTerpilih.namaPaket} (${paketTerpilih.konsol})`
                    : "Pilih paket konsol..."}
                </Text>
              </View>
              <Ionicons
                name={showPaket ? "chevron-up" : "chevron-down"}
                size={18}
                color="#64748B"
              />
            </Pressable>

            {showPaket && (
              <View style={styles.packageList}>
                <ScrollView
                  style={styles.packageListScroll}
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={true}
                >
                  {daftarPaket.map((paket) => {
                    const isSelected = paketTerpilih?.id === paket.id;
                    return (
                      <Pressable
                        key={paket.id}
                        style={({ pressed }) => [
                          styles.packageItem,
                          isSelected && styles.packageItemSelected,
                          pressed && styles.pressed,
                        ]}
                        onPress={() => handlePilihPaket(paket)}
                      >
                        <View style={styles.packageInfo}>
                          <Text style={styles.packageName}>
                            {paket.namaPaket}
                          </Text>
                          <Text style={styles.packageDetail}>
                            {paket.konsol} • {paket.durasi}
                          </Text>
                        </View>
                        <Text style={styles.packagePrice}>
                          {formatRupiah(paket.harga)} / hari
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Jadwal Sewa</Text>
            <Pressable
              style={({ pressed }) => [
                styles.scheduleCard,
                pressed && styles.pressed,
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <View style={styles.scheduleSide}>
                <Text style={styles.scheduleSideLabel}>Mulai Sewa</Text>
                <Text style={styles.scheduleSideDate}>
                  {formatCompactDate(startDate)}
                </Text>
              </View>

              <View style={styles.scheduleDurationBadge}>
                <Text style={styles.scheduleDurationText}>
                  {durasiHari} hari
                </Text>
              </View>

              <View style={styles.scheduleSideRight}>
                <Text style={styles.scheduleSideLabel}>Tanggal Kembali</Text>
                <Text style={styles.scheduleSideDate}>
                  {formatCompactDate(endDate)}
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
          </View>

          <View style={styles.priceEstimateCard}>
            <View style={styles.priceEstimateRow}>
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
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons name="person-outline" size={18} color="#0194F3" />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Data Penyewa</Text>
              <Text style={styles.cardSubtitle}>
                Informasi kontak untuk konfirmasi pemesanan
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Penyewa</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="person-outline" size={18} color="#64748B" />
              <TextInput
                style={styles.textInputFlex}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#94A3B8"
                value={nama}
                onChangeText={setNama}
              />
            </View>
          </View>

          <View style={styles.inputGroupLast}>
            <Text style={styles.label}>Nomor WhatsApp</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="call-outline" size={18} color="#64748B" />
              <TextInput
                style={styles.textInputFlex}
                placeholder="Contoh: 081234567890"
                placeholderTextColor="#94A3B8"
                value={whatsapp}
                onChangeText={setWhatsapp}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons name="location-outline" size={18} color="#0194F3" />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Alamat & Titik Pengantaran</Text>
              <Text style={styles.cardSubtitle}>
                Tulis alamat lengkap dan ambil titik GPS pengantaran
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Alamat Lengkap</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="home-outline" size={18} color="#64748B" />
              <TextInput
                style={styles.textInputFlex}
                placeholder="Nama jalan, nomor rumah, patokan..."
                placeholderTextColor="#94A3B8"
                value={alamat}
                onChangeText={setAlamat}
              />
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.gpsOutlineButton,
              locationLoading && styles.disabledButton,
              pressed && styles.pressed,
            ]}
            onPress={handleGetLocation}
            disabled={locationLoading}
          >
            {locationLoading ? (
              <View style={styles.inlineRow}>
                <ActivityIndicator size="small" color="#0194F3" />
                <Text style={styles.gpsOutlineText}>Mengambil Lokasi...</Text>
              </View>
            ) : (
              <View style={styles.inlineRow}>
                <Ionicons name="locate" size={18} color="#0194F3" />
                <Text style={styles.gpsOutlineText}>
                  Ambil Lokasi Saat Ini
                </Text>
              </View>
            )}
          </Pressable>

          {locationError && (
            <Text style={styles.fieldErrorText}>{locationError}</Text>
          )}

          {location && (
            <View style={styles.locationCard}>
              <View style={styles.locationCardHeader}>
                <View style={styles.inlineRowSmall}>
                  <Ionicons name="checkmark-circle" size={15} color="#10B981" />
                  <Text style={styles.locationCardTitle}>
                    Titik GPS Tersimpan
                  </Text>
                </View>
                <Pressable
                  style={({ pressed }) => [
                    styles.clearSmallBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleClearLocation}
                  hitSlop={8}
                >
                  <Text style={styles.clearSmallText}>Hapus</Text>
                </Pressable>
              </View>

              <View style={styles.coordGrid}>
                <View style={styles.coordItem}>
                  <Text style={styles.coordLabel}>Latitude</Text>
                  <Text style={styles.coordValue}>
                    {location.coords.latitude.toFixed(6)}
                  </Text>
                </View>
                <View style={styles.coordItem}>
                  <Text style={styles.coordLabel}>Longitude</Text>
                  <Text style={styles.coordValue}>
                    {location.coords.longitude.toFixed(6)}
                  </Text>
                </View>
                <View style={styles.coordItem}>
                  <Text style={styles.coordLabel}>Akurasi</Text>
                  <Text style={styles.coordValue}>
                    {location.coords.accuracy !== null
                      ? `${Math.round(location.coords.accuracy)} m`
                      : "-"}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderIcon}>
              <Ionicons name="document-text-outline" size={18} color="#0194F3" />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Catatan & Pengingat</Text>
              <Text style={styles.cardSubtitle}>
                Permintaan tambahan serta pengingat jadwal kembali
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Catatan Tambahan</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Contoh: Minta 2 stik tambahan atau install FIFA terbaru"
              placeholderTextColor="#94A3B8"
              value={catatan}
              onChangeText={setCatatan}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.calendarOutlineButton,
              calendarSaving && styles.disabledButton,
              pressed && styles.pressed,
            ]}
            onPress={handleSaveCalendarReminder}
            disabled={calendarSaving}
          >
            {calendarSaving ? (
              <View style={styles.inlineRow}>
                <ActivityIndicator size="small" color="#0194F3" />
                <Text style={styles.calendarOutlineText}>
                  Menyimpan ke Kalender...
                </Text>
              </View>
            ) : (
              <View style={styles.inlineRow}>
                <Ionicons name="calendar-outline" size={18} color="#0194F3" />
                <Text style={styles.calendarOutlineText}>
                  Simpan Pengingat ke Kalender HP
                </Text>
              </View>
            )}
          </Pressable>

          {calendarResult && (
            <Text
              style={
                calendarResult.success
                  ? styles.calendarSuccessText
                  : styles.fieldErrorText
              }
            >
              {calendarResult.message}
            </Text>
          )}
        </View>

        {error !== "" && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={18} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.primaryActionWrap}>
          <Pressable
            style={({ pressed }) => [
              styles.bookingButton,
              pressed && styles.pressedScale,
            ]}
            onPress={handleBooking}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.bookingButtonText}>Booking Sekarang</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionCards: {
    gap: 14,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  cardHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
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
    color: "#0F172A",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputGroupLast: {
    marginBottom: 0,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  textInputFlex: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 10,
  },
  textArea: {
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#0F172A",
    minHeight: 84,
  },
  selectButton: {
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  selectButtonOpen: {
    borderColor: "#0194F3",
    backgroundColor: "#EFF6FF",
  },
  selectButtonLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectTextActive: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    flexShrink: 1,
  },
  selectPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
    flexShrink: 1,
  },
  packageList: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  packageListScroll: {
    maxHeight: 290,
  },
  packageItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  packageItemSelected: {
    backgroundColor: "#EFF6FF",
  },
  packageInfo: {
    flex: 1,
  },
  packageName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  packageDetail: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  packagePrice: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FF5E1F",
  },
  scheduleCard: {
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 12,
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  scheduleSide: {
    flex: 1.15,
  },
  scheduleSideRight: {
    flex: 1.15,
    alignItems: "flex-end",
  },
  scheduleSideLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 3,
  },
  scheduleSideDate: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  scheduleDurationBadge: {
    backgroundColor: "#0194F3",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  scheduleDurationText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  priceEstimateCard: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 12,
  },
  priceEstimateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  priceEstimateLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  priceEstimateValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FF5E1F",
  },
  priceEstimateBreakdown: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  gpsOutlineButton: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#0194F3",
    borderRadius: 10,
    minHeight: 46,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  gpsOutlineText: {
    color: "#0194F3",
    fontSize: 13,
    fontWeight: "700",
  },
  calendarOutlineButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    minHeight: 46,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarOutlineText: {
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "700",
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inlineRowSmall: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  disabledButton: {
    opacity: 0.7,
  },
  fieldErrorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 17,
  },
  calendarSuccessText: {
    color: "#15803D",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 17,
  },
  locationCard: {
    marginTop: 12,
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
  },
  locationCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  locationCardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },
  clearSmallBtn: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clearSmallText: {
    color: "#DC2626",
    fontSize: 11,
    fontWeight: "700",
  },
  coordGrid: {
    flexDirection: "row",
    gap: 8,
  },
  coordItem: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  coordLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 2,
  },
  coordValue: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0F172A",
  },
  errorContainer: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  primaryActionWrap: {
    marginTop: 6,
  },
  bookingButton: {
    backgroundColor: "#FF5E1F",
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#FF5E1F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  bookingButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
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

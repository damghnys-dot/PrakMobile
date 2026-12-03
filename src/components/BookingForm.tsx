import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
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
import {
  formatTanggalIndonesia,
  hitungBatasPengembalian,
  parseIndonesianDate,
} from "../utils/rentalDate";

const formatIsoDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export type { PaketRental };

export type BookingData = {
  nama: string;
  whatsapp: string;
  paket: PaketRental;
  tanggal: string;
  catatan: string;
  batasPengembalian?: string;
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
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [webDateText, setWebDateText] = useState<string>(() =>
    formatIsoDate(new Date()),
  );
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
    setLocationError(null);
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError(
          "Izin akses lokasi ditolak. Aktifkan izin lokasi di pengaturan perangkat untuk mengambil koordinat GPS.",
        );
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({});
      setLocation(currentPosition);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengambil lokasi perangkat. Pastikan GPS aktif.";
      setLocationError(msg);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleClearLocation = () => {
    setLocation(null);
    setLocationError(null);
  };

  const formattedTanggal = formatTanggalIndonesia(selectedDate);
  const estimasiPengembalian = paketTerpilih
    ? hitungBatasPengembalian(selectedDate, paketTerpilih.durasi)
    : null;

  const handleOpenDatePicker = () => {
    setWebDateText(formatIsoDate(selectedDate));
    setShowDatePicker(true);
  };

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
      if (event.type === "set" && date) {
        setSelectedDate(date);
        setCalendarResult(null);
      }
      return;
    }

    if (date) {
      setSelectedDate(date);
      setCalendarResult(null);
    }
  };

  const handleWebDateChange = (text: string) => {
    setWebDateText(text);
    const parsed = parseIndonesianDate(text);
    if (parsed) {
      setSelectedDate(parsed);
      setCalendarResult(null);
    }
  };

  const handleAdjustWebDate = (deltaDays: number) => {
    const next = new Date(selectedDate.getTime());
    next.setDate(next.getDate() + deltaDays);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (next < todayStart) {
      return;
    }
    setSelectedDate(next);
    setWebDateText(formatIsoDate(next));
    setCalendarResult(null);
  };

  const handleSaveCalendarReminder = async () => {
    if (calendarSaving) return;

    if (!paketTerpilih) {
      setCalendarResult({
        success: false,
        message: "Pilih paket rental terlebih dahulu sebelum menyimpan pengingat.",
      });
      return;
    }

    setCalendarSaving(true);
    setCalendarResult(null);
    try {
      const result = await addBookingReminderToCalendar({
        paket_nama: paketTerpilih.namaPaket,
        durasi_hari: parseDurasiHari(paketTerpilih.durasi),
        created_at: selectedDate.toISOString(),
        total_harga: paketTerpilih.harga,
      });
      setCalendarResult(result);
    } catch (err: unknown) {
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

  const handlePilihPaket = (paket: PaketRental) => {
    setPaketTerpilih(paket);
    setShowPaket(false);
    setError("");
    onSelectPaket?.(paket);
  };

  const handleBooking = () => {
    if (nama.trim() === "") {
      setError("Nama penyewa wajib diisi.");
      return;
    }

    if (whatsapp.trim() === "") {
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (paketTerpilih === null) {
      setError("Silakan pilih paket rental terlebih dahulu.");
      return;
    }

    const batasPengembalian =
      hitungBatasPengembalian(selectedDate, paketTerpilih.durasi) ?? undefined;

    const bookingData: BookingData = {
      nama,
      whatsapp,
      paket: paketTerpilih,
      tanggal: formattedTanggal,
      catatan,
      batasPengembalian,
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
            onPress={() => setShowPaket(!showPaket)}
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
          <Text style={styles.label}>Tanggal Sewa</Text>

          <Pressable
            style={styles.datePickerButton}
            onPress={handleOpenDatePicker}
          >
            <Text style={styles.datePickerValue}>{formattedTanggal}</Text>
            <Text style={styles.datePickerAction}>Pilih Tanggal</Text>
          </Pressable>

          {showDatePicker && Platform.OS === "android" && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          )}

          {Platform.OS === "ios" && (
            <Modal
              visible={showDatePicker}
              transparent
              animationType="fade"
              onRequestClose={() => setShowDatePicker(false)}
            >
              <Pressable
                style={styles.dateModalBackdrop}
                onPress={() => setShowDatePicker(false)}
              >
                <Pressable
                  style={styles.dateModalCard}
                  onPress={(event) => event.stopPropagation()}
                >
                  <Text style={styles.dateModalTitle}>Pilih Tanggal Sewa</Text>
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="spinner"
                    minimumDate={new Date()}
                    onChange={handleDateChange}
                  />
                  <TouchableOpacity
                    style={styles.dateModalDoneButton}
                    onPress={() => setShowDatePicker(false)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.dateModalDoneText}>Selesai</Text>
                  </TouchableOpacity>
                </Pressable>
              </Pressable>
            </Modal>
          )}

          {showDatePicker && Platform.OS === "web" && (
            <View style={styles.webDatePanel}>
              <Text style={styles.webDateHint}>
                Pilih tanggal sewa (format YYYY-MM-DD):
              </Text>
              <TextInput
                style={styles.input}
                value={webDateText}
                onChangeText={handleWebDateChange}
                placeholder="2026-12-03"
                placeholderTextColor="#94A3B8"
              />
              <View style={styles.webDateControls}>
                <TouchableOpacity
                  style={styles.webDateStepBtn}
                  onPress={() => handleAdjustWebDate(-1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.webDateStepText}>-1 Hari</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.webDateStepBtn}
                  onPress={() => {
                    const now = new Date();
                    setSelectedDate(now);
                    setWebDateText(formatIsoDate(now));
                    setCalendarResult(null);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.webDateStepText}>Hari Ini</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.webDateStepBtn}
                  onPress={() => handleAdjustWebDate(1)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.webDateStepText}>+1 Hari</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.dateModalDoneButton}
                onPress={() => setShowDatePicker(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.dateModalDoneText}>Selesai</Text>
              </TouchableOpacity>
            </View>
          )}

          {estimasiPengembalian && (
            <View style={styles.estimateContainer}>
              <Text style={styles.estimateText}>
                Estimasi Pengembalian: {estimasiPengembalian}
              </Text>
            </View>
          )}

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

  estimateContainer: {
    marginTop: 6,
    paddingHorizontal: 2,
  },

  estimateText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0071DC",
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
    paddingVertical: 3,
  },

  locationMetaLabel: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
  },

  locationMetaValue: {
    fontSize: 12,
    color: "#0F172A",
    fontWeight: "700",
  },

  datePickerButton: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  datePickerValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },

  datePickerAction: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0071DC",
  },

  dateModalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  dateModalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
  },

  dateModalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#003087",
    marginBottom: 10,
  },

  dateModalDoneButton: {
    marginTop: 12,
    backgroundColor: "#0071DC",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: "100%",
    alignItems: "center",
  },

  dateModalDoneText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  webDatePanel: {
    marginTop: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
  },

  webDateHint: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },

  webDateControls: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },

  webDateStepBtn: {
    flex: 1,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
  },

  webDateStepText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#003087",
  },

  calendarReminderButton: {
    marginTop: 10,
    backgroundColor: "#003087",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  calendarReminderButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  calendarSuccessText: {
    color: "#047857",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 17,
  },
});

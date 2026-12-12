import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";
import {
  completeBookingById,
  deleteBookingById,
  fetchUserBookings,
} from "../../../services/bookingService";
import {
  addBookingReminderToCalendar,
  CalendarReminderResult,
} from "../../../services/calendarService";
import { cancelBookingNotifications } from "../../../services/bookingNotificationService";
import { Booking } from "../../../types/booking";

type FilterTab = "semua" | "aktif" | "selesai";

const formatRupiah = (angka: number): string =>
  `Rp ${angka.toLocaleString("id-ID")}`;

const formatStatusLabel = (status: string): string => {
  const trimmed = status.trim();
  if (!trimmed) return "Aktif";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
};

const formatTanggalCreatedAt = (isoString: string): string => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getServiceCategoryLabel = (paketNama: string): string => {
  const upper = paketNama.toUpperCase();
  if (upper.includes("PS5")) {
    return "TRIO PLAYSTATION - RENTAL PS5";
  }
  if (upper.includes("PS4")) {
    return "TRIO PLAYSTATION - RENTAL PS4";
  }
  return "TRIO PLAYSTATION - LAYANAN RENTAL";
};

export default function PesananScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [bookingActionError, setBookingActionError] = useState<string | null>(
    null,
  );
  const [calendarLoadingId, setCalendarLoadingId] = useState<string | null>(
    null,
  );
  const [calendarFeedback, setCalendarFeedback] =
    useState<CalendarReminderResult | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("semua");

  const loadBookings = useCallback(async (isPullRefresh = false) => {
    if (isPullRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoadingBookings(true);
    }
    setBookingsError(null);
    setBookingActionError(null);

    try {
      const data = await fetchUserBookings();
      setBookings(data);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar pesanan dari server.";
      setBookingsError(msg);
    } finally {
      setIsLoadingBookings(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    const syncInitialBookings = async () => {
      if (!user?.id) {
        await Promise.resolve();
        if (isActive) {
          setBookings([]);
          setIsLoadingBookings(false);
        }
        return;
      }

      try {
        const data = await fetchUserBookings();
        if (isActive) {
          setBookings(data);
          setBookingsError(null);
        }
      } catch (err: unknown) {
        if (isActive) {
          const msg =
            err instanceof Error
              ? err.message
              : "Gagal memuat daftar pesanan dari server.";
          setBookingsError(msg);
        }
      } finally {
        if (isActive) {
          setIsLoadingBookings(false);
        }
      }
    };

    void syncInitialBookings();

    return () => {
      isActive = false;
    };
  }, [user?.id]);

  const handleCompleteBooking = async (bookingId: string) => {
    const previousBookings = bookings;
    setBookingActionError(null);
    setCalendarFeedback(null);
    setBookings((current) =>
      current.map((item) =>
        item.id === bookingId ? { ...item, status: "selesai" } : item,
      ),
    );

    try {
      await completeBookingById(bookingId);
    } catch (err: unknown) {
      setBookings(previousBookings);
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memperbarui status pesanan. Data telah dikembalikan.";
      setBookingActionError(msg);
      return;
    }

    try {
      await cancelBookingNotifications(bookingId);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal membatalkan notifikasi pesanan.";
      setBookingActionError(
        `Status pesanan sudah diperbarui, tetapi notifikasinya gagal dibatalkan: ${msg}`,
      );
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    const previousBookings = bookings;
    setBookingActionError(null);
    setCalendarFeedback(null);
    setBookings((current) => current.filter((item) => item.id !== bookingId));

    try {
      await deleteBookingById(bookingId);
    } catch (err: unknown) {
      setBookings(previousBookings);
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal menghapus pesanan. Data telah dikembalikan.";
      setBookingActionError(msg);
      return;
    }

    try {
      await cancelBookingNotifications(bookingId);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal membatalkan notifikasi pesanan.";
      setBookingActionError(
        `Pesanan sudah dihapus, tetapi notifikasinya gagal dibatalkan: ${msg}`,
      );
    }
  };

  const handleAddCalendarReminder = async (booking: Booking) => {
    if (calendarLoadingId !== null) return;
    setCalendarLoadingId(booking.id);
    setCalendarFeedback(null);
    setBookingActionError(null);

    try {
      const result = await addBookingReminderToCalendar({
        paket_nama: booking.paket_nama,
        durasi_hari: booking.durasi_hari,
        created_at: booking.created_at,
        total_harga: booking.total_harga,
      });
      setCalendarFeedback(result);
    } catch (err: unknown) {
      setCalendarFeedback({
        success: false,
        message:
          err instanceof Error
            ? err.message
            : "Gagal menambahkan pengingat ke kalender.",
      });
    } finally {
      setCalendarLoadingId(null);
    }
  };

  const filteredBookings = useMemo(() => {
    if (activeFilter === "semua") return bookings;
    return bookings.filter(
      (item) => item.status.trim().toLowerCase() === activeFilter,
    );
  }, [bookings, activeFilter]);

  const countAktif = useMemo(
    () =>
      bookings.filter((item) => item.status.trim().toLowerCase() === "aktif")
        .length,
    [bookings],
  );
  const countSelesai = useMemo(
    () =>
      bookings.filter((item) => item.status.trim().toLowerCase() === "selesai")
        .length,
    [bookings],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadBookings(true)}
            colors={["#0071DC"]}
            tintColor="#0071DC"
          />
        }
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
            <View style={styles.topBarText}>
              <Text style={styles.pageTitle}>Riwayat Pemesanan</Text>
              <Text style={styles.pageSubtitle}>
                Tarik ke bawah atau tekan Segarkan untuk memperbarui data cloud.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.refreshButton}
              onPress={() => loadBookings(false)}
              disabled={isLoadingBookings || isRefreshing}
              activeOpacity={0.8}
            >
              <Text style={styles.refreshButtonText}>Segarkan</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.filterBar}>
            {(
              [
                { key: "semua", label: `Semua (${bookings.length})` },
                { key: "aktif", label: `Aktif (${countAktif})` },
                { key: "selesai", label: `Selesai (${countSelesai})` },
              ] as { key: FilterTab; label: string }[]
            ).map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.filterTab,
                    isSelected && styles.filterTabActive,
                  ]}
                  onPress={() => setActiveFilter(tab.key)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      isSelected && styles.filterTabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {bookingActionError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerTitle}>Aksi Gagal</Text>
              <Text style={styles.errorBannerText}>{bookingActionError}</Text>
            </View>
          )}

          {calendarFeedback && (
            <View
              style={
                calendarFeedback.success
                  ? styles.successBanner
                  : styles.errorBanner
              }
            >
              <Text
                style={
                  calendarFeedback.success
                    ? styles.successBannerTitle
                    : styles.errorBannerTitle
                }
              >
                {calendarFeedback.success
                  ? "Pengingat Kalender Tersimpan"
                  : "Pengingat Kalender Gagal"}
              </Text>
              <Text
                style={
                  calendarFeedback.success
                    ? styles.successBannerText
                    : styles.errorBannerText
                }
              >
                {calendarFeedback.message}
              </Text>
            </View>
          )}

          {isLoadingBookings ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color="#0071DC" />
              <Text style={styles.loadingText}>Memuat pesanan Anda...</Text>
            </View>
          ) : bookingsError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerTitle}>Gagal Memuat Pesanan</Text>
              <Text style={styles.errorBannerText}>{bookingsError}</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => loadBookings(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.retryButtonText}>Coba Lagi</Text>
              </TouchableOpacity>
            </View>
          ) : filteredBookings.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {activeFilter === "semua"
                  ? "Belum Ada Pesanan"
                  : `Tidak Ada Pesanan ${formatStatusLabel(activeFilter)}`}
              </Text>
              <Text style={styles.emptySubtitle}>
                {activeFilter === "semua"
                  ? "Mulai sewa konsol PlayStation favorit Anda sekarang, dan riwayat pemesanan akan tampil otomatis di sini."
                  : "Ubah filter tab di atas atau buat pesanan baru di halaman Beranda."}
              </Text>
              <TouchableOpacity
                style={styles.emptyCtaButton}
                onPress={() => router.replace("/(app)/(tabs)")}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyCtaText}>Mulai Sewa PS</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.cardsList}>
              {filteredBookings.map((booking) => {
                const normalizedStatus = booking.status.trim().toLowerCase();
                const isAktif = normalizedStatus === "aktif";
                const isSelesai = normalizedStatus === "selesai";

                return (
                  <View key={booking.id} style={styles.orderCard}>
                    <View style={styles.accentStrip}>
                      <Text style={styles.accentStripText}>
                        {getServiceCategoryLabel(booking.paket_nama)}
                      </Text>
                    </View>

                    <View style={styles.orderCardBody}>
                      <Text style={styles.paketTitle}>
                        {booking.paket_nama}
                      </Text>

                      <View style={styles.metaGrid}>
                        <View style={styles.metaColumn}>
                          <Text style={styles.metaLabel}>Durasi Sewa</Text>
                          <Text style={styles.metaValue}>
                            {booking.durasi_hari} Hari
                          </Text>
                        </View>
                        <View style={styles.metaColumn}>
                          <Text style={styles.metaLabel}>Total Harga</Text>
                          <Text style={styles.priceValue}>
                            {formatRupiah(booking.total_harga)}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.createdAtText}>
                        Dibuat: {formatTanggalCreatedAt(booking.created_at)}
                      </Text>

                      <View style={styles.statusRow}>
                        <View
                          style={[
                            styles.statusDot,
                            isSelesai
                              ? styles.statusDotCompleted
                              : styles.statusDotActive,
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusLabel,
                            isSelesai
                              ? styles.statusLabelCompleted
                              : styles.statusLabelActive,
                          ]}
                        >
                          {formatStatusLabel(booking.status)}
                        </Text>
                      </View>

                      {isAktif ? (
                        <View style={styles.actionsWrapper}>
                          <View style={styles.primaryActionsRow}>
                            <TouchableOpacity
                              style={[
                                styles.outlineBlueButton,
                                calendarLoadingId === booking.id &&
                                  styles.buttonDisabled,
                              ]}
                              onPress={() => handleAddCalendarReminder(booking)}
                              disabled={calendarLoadingId !== null}
                              activeOpacity={0.85}
                            >
                              {calendarLoadingId === booking.id ? (
                                <ActivityIndicator
                                  size="small"
                                  color="#0071DC"
                                />
                              ) : (
                                <Text style={styles.outlineBlueButtonText}>
                                  Ingatkan Kalender
                                </Text>
                              )}
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.solidBlueButton}
                              onPress={() => handleCompleteBooking(booking.id)}
                              activeOpacity={0.85}
                            >
                              <Text style={styles.solidBlueButtonText}>
                                Tandai Selesai
                              </Text>
                            </TouchableOpacity>
                          </View>

                          <TouchableOpacity
                            style={styles.cancelLinkButton}
                            onPress={() => handleCancelBooking(booking.id)}
                            activeOpacity={0.8}
                          >
                            <Text style={styles.cancelLinkText}>Batalkan</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <View style={styles.primaryActionsRow}>
                          <TouchableOpacity
                            style={styles.outlineDangerButton}
                            onPress={() => handleCancelBooking(booking.id)}
                            activeOpacity={0.85}
                          >
                            <Text style={styles.outlineDangerButtonText}>
                              Hapus Riwayat
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.solidBlueButton}
                            onPress={() => router.replace("/(app)/(tabs)")}
                            activeOpacity={0.85}
                          >
                            <Text style={styles.solidBlueButtonText}>
                              Pesan Lagi
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    paddingBottom: 36,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 680,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 14,
  },
  topBarText: {
    flex: 1,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },
  pageSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
    lineHeight: 18,
  },
  refreshButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: "#0071DC",
    fontSize: 12,
    fontWeight: "700",
  },
  filterBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  filterTabActive: {
    backgroundColor: "#0071DC",
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  filterTabTextActive: {
    color: "#FFFFFF",
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  errorBannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#991B1B",
    marginBottom: 3,
  },
  errorBannerText: {
    fontSize: 13,
    color: "#B91C1C",
    lineHeight: 18,
  },
  successBanner: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  successBannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#065F46",
    marginBottom: 3,
  },
  successBannerText: {
    fontSize: 13,
    color: "#047857",
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#DC2626",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 18,
  },
  emptyCtaButton: {
    backgroundColor: "#0071DC",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
  },
  emptyCtaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  cardsList: {
    gap: 14,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#003087",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  accentStrip: {
    backgroundColor: "#0071DC",
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  accentStripText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  orderCardBody: {
    padding: 15,
  },
  paketTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },
  metaGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 10,
  },
  metaColumn: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  priceValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0071DC",
  },
  createdAtText: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 14,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 999,
  },
  statusDotActive: {
    backgroundColor: "#0071DC",
  },
  statusDotCompleted: {
    backgroundColor: "#16A34A",
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  statusLabelActive: {
    color: "#0071DC",
  },
  statusLabelCompleted: {
    color: "#15803D",
  },
  actionsWrapper: {
    gap: 8,
  },
  primaryActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  outlineBlueButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#0071DC",
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineBlueButtonText: {
    color: "#0071DC",
    fontSize: 13,
    fontWeight: "800",
  },
  outlineDangerButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineDangerButtonText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "800",
  },
  solidBlueButton: {
    flex: 1,
    backgroundColor: "#0071DC",
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  solidBlueButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  cancelLinkButton: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  cancelLinkText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#DC2626",
  },
});

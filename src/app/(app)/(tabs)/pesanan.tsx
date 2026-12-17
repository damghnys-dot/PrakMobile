import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { cancelBookingNotifications } from "../../../services/bookingNotificationService";
import {
  completeBookingById,
  deleteBookingById,
  fetchUserBookings,
} from "../../../services/bookingService";
import {
  addBookingReminderToCalendar,
  CalendarReminderResult,
} from "../../../services/calendarService";
import {
  cancelNotificationById,
  getBookingNotificationId,
  removeBookingNotificationId,
  saveBookingNotificationId,
  scheduleReturnReminderNotification,
} from "../../../services/notificationService";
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
    return "RENTAL PLAYSTATION 5";
  }
  if (upper.includes("PS4")) {
    return "RENTAL PLAYSTATION 4";
  }
  if (upper.includes("PS3")) {
    return "RENTAL PLAYSTATION 3";
  }
  if (upper.includes("NINTENDO") || upper.includes("SWITCH")) {
    return "RENTAL NINTENDO";
  }
  if (upper.includes("XBOX") || upper.includes("ALLY")) {
    return "RENTAL XBOX";
  }
  return "TRIO PLAYSTATION RENTAL";
};

export default function PesananScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
  const [notifLoadingId, setNotifLoadingId] = useState<string | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [activeNotifIds, setActiveNotifIds] = useState<Record<string, string>>(
    {},
  );
  const [activeFilter, setActiveFilter] = useState<FilterTab>("semua");

  const buildNotifMapFromBookings = useCallback((items: Booking[]) => {
    const nextMap: Record<string, string> = {};
    for (const item of items) {
      const savedId = getBookingNotificationId(item.id);
      if (savedId) {
        nextMap[item.id] = savedId;
      }
    }
    return nextMap;
  }, []);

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
      setActiveNotifIds(buildNotifMapFromBookings(data));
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
  }, [buildNotifMapFromBookings]);

  useFocusEffect(
    useCallback(() => {
      if (!user?.id) {
        return;
      }
      setActiveNotifIds((current) => {
        const synced = buildNotifMapFromBookings(bookings);
        const currentKeys = Object.keys(current);
        const syncedKeys = Object.keys(synced);
        if (
          currentKeys.length === syncedKeys.length &&
          syncedKeys.every((key) => current[key] === synced[key])
        ) {
          return current;
        }
        return synced;
      });
    }, [user?.id, bookings, buildNotifMapFromBookings]),
  );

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
          setActiveNotifIds(buildNotifMapFromBookings(data));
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
  }, [user?.id, buildNotifMapFromBookings]);

  const handleCompleteBooking = async (bookingId: string) => {
    const previousBookings = bookings;
    setBookingActionError(null);
    setCalendarFeedback(null);
    setNotifFeedback(null);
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
      const savedNotifId =
        activeNotifIds[bookingId] ?? getBookingNotificationId(bookingId);
      if (savedNotifId) {
        await cancelNotificationById(savedNotifId);
        removeBookingNotificationId(bookingId);
        setActiveNotifIds((prev) => {
          const next = { ...prev };
          delete next[bookingId];
          return next;
        });
      }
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
    setNotifFeedback(null);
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
      const savedNotifId =
        activeNotifIds[bookingId] ?? getBookingNotificationId(bookingId);
      if (savedNotifId) {
        await cancelNotificationById(savedNotifId);
        removeBookingNotificationId(bookingId);
        setActiveNotifIds((prev) => {
          const next = { ...prev };
          delete next[bookingId];
          return next;
        });
      }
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

  const handleToggleLocalReminder = async (booking: Booking) => {
    if (notifLoadingId !== null) return;
    setNotifLoadingId(booking.id);
    setNotifFeedback(null);
    setCalendarFeedback(null);
    setBookingActionError(null);

    const existingNotifId =
      activeNotifIds[booking.id] ?? getBookingNotificationId(booking.id);

    try {
      if (existingNotifId) {
        await cancelNotificationById(existingNotifId);
        removeBookingNotificationId(booking.id);
        setActiveNotifIds((prev) => {
          const next = { ...prev };
          delete next[booking.id];
          return next;
        });
        setNotifFeedback({
          success: true,
          message: `Pengingat notifikasi untuk ${booking.paket_nama} berhasil dibatalkan.`,
        });
      } else {
        const newNotifId = await scheduleReturnReminderNotification(
          booking.paket_nama,
          10,
        );
        saveBookingNotificationId(booking.id, newNotifId);
        setActiveNotifIds((prev) => ({
          ...prev,
          [booking.id]: newNotifId,
        }));
        setNotifFeedback({
          success: true,
          message: `Pengingat notifikasi untuk ${booking.paket_nama} dijadwalkan 10 detik lagi.`,
        });
      }
    } catch (err: unknown) {
      setNotifFeedback({
        success: false,
        message:
          err instanceof Error
            ? err.message
            : "Gagal mengatur pengingat notifikasi lokal.",
      });
    } finally {
      setNotifLoadingId(null);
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
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 36) },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="never"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadBookings(true)}
            colors={["#0194F3"]}
            tintColor="#0194F3"
          />
        }
      >
        <View style={styles.container}>
          <View style={styles.topRow}>
            <View style={styles.topTextCol}>
              <Text style={styles.pageTitle}>Riwayat Pemesanan</Text>
              <Text style={styles.pageSubtitle}>
                Tarik ke bawah untuk menyegarkan status terbaru.
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.refreshPill,
                pressed && styles.pressed,
              ]}
              onPress={() => loadBookings(false)}
              disabled={isLoadingBookings || isRefreshing}
              hitSlop={6}
            >
              <Ionicons name="refresh-outline" size={16} color="#0194F3" />
              <Text style={styles.refreshPillText}>Segarkan</Text>
            </Pressable>
          </View>

          <View style={styles.filterPillsRow}>
            {(
              [
                { key: "semua", label: `Semua (${bookings.length})` },
                { key: "aktif", label: `Aktif (${countAktif})` },
                { key: "selesai", label: `Selesai (${countSelesai})` },
              ] as { key: FilterTab; label: string }[]
            ).map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  style={({ pressed }) => [
                    styles.filterPill,
                    isSelected && styles.filterPillActive,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => setActiveFilter(tab.key)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      isSelected && styles.filterPillTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {bookingActionError && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color="#DC2626" />
              <View style={styles.bannerTextCol}>
                <Text style={styles.errorBannerTitle}>Aksi Gagal</Text>
                <Text style={styles.errorBannerText}>{bookingActionError}</Text>
              </View>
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
              <Ionicons
                name={
                  calendarFeedback.success ? "checkmark-circle" : "alert-circle"
                }
                size={18}
                color={calendarFeedback.success ? "#15803D" : "#DC2626"}
              />
              <View style={styles.bannerTextCol}>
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
            </View>
          )}

          {notifFeedback && (
            <View
              style={
                notifFeedback.success
                  ? styles.successBanner
                  : styles.errorBanner
              }
            >
              <Ionicons
                name={
                  notifFeedback.success ? "checkmark-circle" : "alert-circle"
                }
                size={18}
                color={notifFeedback.success ? "#16A34A" : "#DC2626"}
              />
              <View style={styles.bannerTextCol}>
                <Text
                  style={
                    notifFeedback.success
                      ? styles.successBannerTitle
                      : styles.errorBannerTitle
                  }
                >
                  {notifFeedback.success
                    ? "Pengingat Notifikasi Diperbarui"
                    : "Pengingat Notifikasi Gagal"}
                </Text>
                <Text
                  style={
                    notifFeedback.success
                      ? styles.successBannerText
                      : styles.errorBannerText
                  }
                >
                  {notifFeedback.message}
                </Text>
              </View>
            </View>
          )}

          {isLoadingBookings ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color="#0194F3" />
              <Text style={styles.loadingText}>Memuat pesanan Anda...</Text>
            </View>
          ) : bookingsError ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorBannerTitle}>Gagal Memuat Pesanan</Text>
              <Text style={styles.errorBannerText}>{bookingsError}</Text>
              <Pressable
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressedScale,
                ]}
                onPress={() => loadBookings(false)}
              >
                <Text style={styles.retryButtonText}>Coba Lagi</Text>
              </Pressable>
            </View>
          ) : filteredBookings.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="receipt-outline" size={28} color="#0194F3" />
              </View>
              <Text style={styles.emptyTitle}>
                {activeFilter === "semua"
                  ? "Belum Ada Pesanan"
                  : `Tidak Ada Pesanan ${formatStatusLabel(activeFilter)}`}
              </Text>
              <Text style={styles.emptySubtitle}>
                {activeFilter === "semua"
                  ? "Mulai sewa konsol PlayStation favorit Anda sekarang, dan riwayat pemesanan akan tampil otomatis di sini."
                  : "Pilih tab filter lain atau buat pesanan baru melalui halaman Beranda."}
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.emptyCtaButton,
                  pressed && styles.pressedScale,
                ]}
                onPress={() => router.replace("/(app)/(tabs)")}
              >
                <Text style={styles.emptyCtaText}>Mulai Sewa PS</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.cardsList}>
              {filteredBookings.map((booking) => {
                const normalizedStatus = booking.status.trim().toLowerCase();
                const isAktif = normalizedStatus === "aktif";
                const isSelesai = normalizedStatus === "selesai";

                return (
                  <View key={booking.id} style={styles.orderCard}>
                    <View style={styles.cardTopHeader}>
                      <View style={styles.serviceTagRow}>
                        <Ionicons
                          name="game-controller"
                          size={14}
                          color="#0194F3"
                        />
                        <Text style={styles.serviceTagText}>
                          {getServiceCategoryLabel(booking.paket_nama)}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.statusBadge,
                          isSelesai
                            ? styles.statusBadgeDone
                            : styles.statusBadgeActive,
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            isSelesai
                              ? styles.statusDotDone
                              : styles.statusDotActive,
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusBadgeText,
                            isSelesai
                              ? styles.statusBadgeTextDone
                              : styles.statusBadgeTextActive,
                          ]}
                        >
                          {formatStatusLabel(booking.status)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.orderBody}>
                      <Text style={styles.paketTitle}>{booking.paket_nama}</Text>

                      <View style={styles.metaGrid}>
                        <View style={styles.metaCol}>
                          <Text style={styles.metaLabel}>Durasi Sewa</Text>
                          <Text style={styles.metaValue}>
                            {booking.durasi_hari} Hari
                          </Text>
                        </View>
                        <View style={styles.metaColRight}>
                          <Text style={styles.metaLabel}>Total Harga</Text>
                          <Text style={styles.priceValue}>
                            {formatRupiah(booking.total_harga)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.dateRow}>
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color="#64748B"
                        />
                        <Text style={styles.createdAtText}>
                          Dibuat: {formatTanggalCreatedAt(booking.created_at)}
                        </Text>
                      </View>

                      {isAktif ? (
                        <View style={styles.activeActionsContainer}>
                          <Pressable
                            style={({ pressed }) => [
                              styles.calendarSoftBtn,
                              calendarLoadingId === booking.id &&
                                styles.disabledBtn,
                              pressed && styles.pressed,
                            ]}
                            onPress={() => handleAddCalendarReminder(booking)}
                            disabled={calendarLoadingId !== null}
                          >
                            {calendarLoadingId === booking.id ? (
                              <ActivityIndicator size="small" color="#0194F3" />
                            ) : (
                              <>
                                <Ionicons
                                  name="calendar-outline"
                                  size={16}
                                  color="#0194F3"
                                />
                                <Text style={styles.calendarSoftBtnText}>
                                  Ingatkan di Kalender
                                </Text>
                              </>
                            )}
                          </Pressable>

                          <Pressable
                            style={({ pressed }) => [
                              activeNotifIds[booking.id]
                                ? styles.notifCancelBtn
                                : styles.calendarSoftBtn,
                              notifLoadingId === booking.id &&
                                styles.disabledBtn,
                              pressed && styles.pressed,
                            ]}
                            onPress={() => handleToggleLocalReminder(booking)}
                            disabled={notifLoadingId !== null}
                          >
                            {notifLoadingId === booking.id ? (
                              <ActivityIndicator
                                size="small"
                                color={
                                  activeNotifIds[booking.id]
                                    ? "#DC2626"
                                    : "#0194F3"
                                }
                              />
                            ) : activeNotifIds[booking.id] ? (
                              <>
                                <Ionicons
                                  name="notifications-off-outline"
                                  size={16}
                                  color="#DC2626"
                                />
                                <Text style={styles.notifCancelBtnText}>
                                  Batal Pengingat
                                </Text>
                              </>
                            ) : (
                              <>
                                <Ionicons
                                  name="notifications-outline"
                                  size={16}
                                  color="#0194F3"
                                />
                                <Text style={styles.calendarSoftBtnText}>
                                  Pasang Pengingat Notifikasi (10 Detik)
                                </Text>
                              </>
                            )}
                          </Pressable>

                          <View style={styles.actionRow}>
                            <Pressable
                              style={({ pressed }) => [
                                styles.cancelOutlineBtn,
                                pressed && styles.pressed,
                              ]}
                              onPress={() => handleCancelBooking(booking.id)}
                            >
                              <Text style={styles.cancelOutlineText}>
                                Batalkan
                              </Text>
                            </Pressable>

                            <Pressable
                              style={({ pressed }) => [
                                styles.solidBlueBtn,
                                pressed && styles.pressedScale,
                              ]}
                              onPress={() => handleCompleteBooking(booking.id)}
                            >
                              <Text style={styles.solidBlueText}>Selesai</Text>
                            </Pressable>
                          </View>
                        </View>
                      ) : (
                        <View style={styles.actionRow}>
                          <Pressable
                            style={({ pressed }) => [
                              styles.cancelOutlineBtn,
                              pressed && styles.pressed,
                            ]}
                            onPress={() => handleCancelBooking(booking.id)}
                          >
                            <Text style={styles.cancelOutlineText}>
                              Hapus Riwayat
                            </Text>
                          </Pressable>

                          <Pressable
                            style={({ pressed }) => [
                              styles.solidBlueBtn,
                              pressed && styles.pressedScale,
                            ]}
                            onPress={() => router.replace("/(app)/(tabs)")}
                          >
                            <Text style={styles.solidBlueText}>Pesan Lagi</Text>
                          </Pressable>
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
    </View>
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
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 680,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  topTextCol: {
    flex: 1,
  },
  pageTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0F172A",
  },
  pageSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  refreshPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 999,
    paddingHorizontal: 12,
    minHeight: 40,
  },
  refreshPillText: {
    color: "#0194F3",
    fontSize: 12,
    fontWeight: "700",
  },
  filterPillsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  filterPill: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  filterPillActive: {
    backgroundColor: "#0194F3",
    borderColor: "#0194F3",
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  filterPillTextActive: {
    color: "#FFFFFF",
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  successBanner: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bannerTextCol: {
    flex: 1,
  },
  errorBannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#991B1B",
    marginBottom: 2,
  },
  errorBannerText: {
    fontSize: 12,
    color: "#B91C1C",
    lineHeight: 17,
  },
  successBannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#065F46",
    marginBottom: 2,
  },
  successBannerText: {
    fontSize: 12,
    color: "#047857",
    lineHeight: 17,
  },
  errorCard: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    padding: 16,
  },
  retryButton: {
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: "#DC2626",
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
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
    backgroundColor: "#0194F3",
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  cardTopHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 8,
  },
  serviceTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  serviceTagText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0071DC",
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusBadgeActive: {
    backgroundColor: "#DCFCE7",
  },
  statusBadgeDone: {
    backgroundColor: "#F1F5F9",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  statusDotActive: {
    backgroundColor: "#15803D",
  },
  statusDotDone: {
    backgroundColor: "#64748B",
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  statusBadgeTextActive: {
    color: "#15803D",
  },
  statusBadgeTextDone: {
    color: "#475569",
  },
  orderBody: {
    padding: 14,
  },
  paketTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 10,
  },
  metaGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F4F6F9",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 10,
  },
  metaCol: {
    flex: 1,
  },
  metaColRight: {
    flex: 1,
    alignItems: "flex-end",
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
    fontSize: 15,
    fontWeight: "800",
    color: "#FF5E1F",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 14,
  },
  createdAtText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  activeActionsContainer: {
    gap: 8,
  },
  calendarSoftBtn: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  calendarSoftBtnText: {
    color: "#0194F3",
    fontSize: 13,
    fontWeight: "700",
  },
  notifCancelBtn: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  notifCancelBtnText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
  },
  cancelOutlineBtn: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelOutlineText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },
  solidBlueBtn: {
    flex: 1,
    backgroundColor: "#0194F3",
    borderRadius: 10,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  solidBlueText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  disabledBtn: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

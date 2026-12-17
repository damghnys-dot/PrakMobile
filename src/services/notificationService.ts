import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

const DEFAULT_CHANNEL_ID = "default";
const bookingNotificationMap = new Map<string, string>();

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export interface PushRegistrationResult {
  token: string | null;
  permissionStatus: string;
  isPhysicalDevice: boolean;
  error: string | null;
}

async function ensureAndroidDefaultChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: "Notifikasi TRIO PlayStation",
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#0194F3",
  });
}

async function ensureLocalNotificationReady(): Promise<void> {
  if (Platform.OS === "web") {
    throw new Error(
      "Fitur notifikasi hanya tersedia pada perangkat Android atau iOS.",
    );
  }

  await ensureAndroidDefaultChannel();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error(
      "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat.",
    );
  }
}

export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  if (Platform.OS === "web") {
    return {
      token: null,
      permissionStatus: "unsupported",
      isPhysicalDevice: false,
      error: "Push token hanya tersedia di perangkat fisik Android atau iOS.",
    };
  }

  if (!Device.isDevice) {
    return {
      token: null,
      permissionStatus: "unavailable",
      isPhysicalDevice: false,
      error:
        "Push token hanya tersedia di perangkat fisik (bukan emulator atau simulator).",
    };
  }

  let finalStatus = "undetermined";

  try {
    await ensureAndroidDefaultChannel();

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return {
        token: null,
        permissionStatus: finalStatus,
        isPhysicalDevice: true,
        error:
          "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat.",
      };
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    if (!projectId) {
      return {
        token: null,
        permissionStatus: finalStatus,
        isPhysicalDevice: true,
        error:
          "EAS projectId tidak ditemukan pada konfigurasi aplikasi (app.json).",
      };
    }

    const pushTokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return {
      token: pushTokenResponse.data,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      error: null,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Gagal mengambil ExponentPushToken dari server Expo.";
    return {
      token: null,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      error: message,
    };
  }
}

export async function sendBookingConfirmationNotification(
  paketNama: string,
): Promise<string> {
  await ensureLocalNotificationReady();

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Booking Berhasil - TRIO PlayStation",
      body: `Pesanan sewa ${paketNama} Anda berhasil dicatat. Pantau statusnya di halaman Pesanan Saya.`,
      sound: true,
      data: { screen: "/(app)/(tabs)/pesanan" },
    },
    trigger: null,
  });

  return notificationId;
}

export async function scheduleReturnReminderNotification(
  paketNama: string,
  seconds = 10,
): Promise<string> {
  await ensureLocalNotificationReady();

  const safeSeconds = Math.max(1, Math.trunc(seconds));

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pengingat Pengembalian - TRIO PlayStation",
      body: `Waktunya mempersiapkan pengembalian unit ${paketNama} sesuai jadwal sewa Anda.`,
      sound: true,
      data: { screen: "/(app)/(tabs)/pesanan" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: safeSeconds,
      repeats: false,
      ...(Platform.OS === "android" ? { channelId: DEFAULT_CHANNEL_ID } : {}),
    },
  });

  return notificationId;
}

export async function scheduleDailyPromoNotification(
  hour = 10,
  minute = 0,
): Promise<string> {
  await ensureLocalNotificationReady();

  const safeHour = Math.min(23, Math.max(0, Math.trunc(hour)));
  const safeMinute = Math.min(59, Math.max(0, Math.trunc(minute)));

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Promo Harian - TRIO PlayStation",
      body: "Cek promo sewa PS5 Pro dan koleksi konsol terbaik hari ini di TRIO PlayStation.",
      sound: true,
      data: { screen: "/(app)/paket/4" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: safeHour,
      minute: safeMinute,
      ...(Platform.OS === "android" ? { channelId: DEFAULT_CHANNEL_ID } : {}),
    },
  });

  return notificationId;
}

export async function cancelNotificationById(
  notificationId: string,
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function cancelAllNotifications(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

export function saveBookingNotificationId(
  bookingId: string,
  notificationId: string,
): void {
  bookingNotificationMap.set(bookingId, notificationId);
}

export function getBookingNotificationId(
  bookingId: string,
): string | undefined {
  return bookingNotificationMap.get(bookingId);
}

export function removeBookingNotificationId(bookingId: string): void {
  bookingNotificationMap.delete(bookingId);
}

import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";
import { parseIndonesianDate } from "../utils/rentalDate";

const ANDROID_CHANNEL_ID = "booking-reminders";
const RENTAL_START_HOUR = 9;
const BILLING_REMINDER_MINUTES = 60;

interface ScheduleBookingNotificationsInput {
  bookingId: string;
  packageName: string;
  startDateText: string;
  durationDays: number;
}

interface ScheduledBookingNotification {
  title: string;
  body: string;
  eventType: string;
  date: Date;
}

async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    throw new Error("Notifikasi lokal hanya tersedia di aplikasi Android atau iOS.");
  }

  let notificationChannelAvailable = false;

  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: "Pengingat pesanan",
        importance: AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#003087",
      });
      notificationChannelAvailable = true;
    } catch (error: unknown) {
      console.warn(
        "Channel notifikasi Android tidak dapat dibuat; notifikasi akan memakai channel bawaan.",
        error,
      );
    }
  }

  const permission = await Notifications.getPermissionsAsync();
  const result = permission.granted
    ? permission
    : await Notifications.requestPermissionsAsync();

  if (!result.granted) {
    throw new Error(
      "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat.",
    );
  }

  return notificationChannelAvailable;
}

function createDateAtRentalHour(date: Date): Date {
  const scheduledDate = new Date(date);
  scheduledDate.setHours(RENTAL_START_HOUR, 0, 0, 0);
  return scheduledDate;
}

export async function scheduleBookingNotifications({
  bookingId,
  packageName,
  startDateText,
  durationDays,
}: ScheduleBookingNotificationsInput): Promise<number> {
  const notificationChannelAvailable = await ensureNotificationPermission();

  const startDate = parseIndonesianDate(startDateText);
  if (!startDate) {
    throw new Error("Tanggal mulai sewa tidak valid; pengingat tidak dapat dibuat.");
  }

  const startAt = createDateAtRentalHour(startDate);
  const endAt = new Date(startAt);
  endAt.setDate(endAt.getDate() + Math.max(1, Math.trunc(durationDays)));

  const reminderAt = new Date(
    endAt.getTime() - BILLING_REMINDER_MINUTES * 60 * 1000,
  );
  const now = Date.now();
  const scheduledNotifications: ScheduledBookingNotification[] = [
    {
      title: "Waktu sewa dimulai",
      body: `Waktu sewa ${packageName} dimulai hari ini pukul 09.00.`,
      eventType: "rental-start",
      date: startAt,
    },
    {
      title: "Pengingat billing",
      body: `Sisa billing ${packageName} tinggal 1 jam. Waktu sewa berakhir pukul 09.00.`,
      eventType: "billing-reminder",
      date: reminderAt,
    },
    {
      title: "Waktu billing habis",
      body: `Waktu sewa ${packageName} telah berakhir. Silakan kembalikan unit.`,
      eventType: "billing-ended",
      date: endAt,
    },
  ].filter((notification) => notification.date.getTime() > now);

  const scheduledIds: string[] = [];
  try {
    for (const notification of scheduledNotifications) {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: { bookingId, eventType: notification.eventType },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: notification.date,
          ...(Platform.OS === "android" && notificationChannelAvailable
            ? { channelId: ANDROID_CHANNEL_ID }
            : {}),
        },
      });
      scheduledIds.push(identifier);
    }

    const immediateTrigger: Notifications.NotificationTriggerInput =
      Platform.OS === "android" && notificationChannelAvailable
        ? { channelId: ANDROID_CHANNEL_ID }
        : null;
    const immediateId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pesanan berhasil dibuat",
        body: `Pesanan ${packageName} berhasil disimpan. Pengingat sewa sudah dijadwalkan.`,
        data: { bookingId, eventType: "booking-created" },
      },
      trigger: immediateTrigger,
    });
    scheduledIds.push(immediateId);
  } catch (error: unknown) {
    await Promise.all(
      scheduledIds.map((identifier) =>
        Notifications.cancelScheduledNotificationAsync(identifier),
      ),
    );
    throw error;
  }

  return scheduledIds.length;
}

export async function cancelBookingNotifications(
  bookingId: string,
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();
  const matchingNotifications = scheduledNotifications.filter(
    (notification) => notification.content.data?.bookingId === bookingId,
  );

  await Promise.all(
    matchingNotifications.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(
        notification.identifier,
      ),
    ),
  );
}

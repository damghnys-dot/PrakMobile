import * as Calendar from "expo-calendar/legacy";
import { Platform } from "react-native";

export interface CalendarBookingInput {
  paket_nama: string;
  durasi_hari: number;
  created_at: string;
  total_harga?: number;
}

export interface CalendarReminderResult {
  success: boolean;
  message: string;
}

export async function addBookingReminderToCalendar(
  booking: CalendarBookingInput,
): Promise<CalendarReminderResult> {
  if (Platform.OS === "web") {
    return {
      success: false,
      message: "Fitur kalender hanya tersedia di perangkat Android atau iOS.",
    };
  }

  try {
    const { status } = await Calendar.requestCalendarPermissionsAsync();
    if (status !== "granted") {
      return {
        success: false,
        message:
          "Izin akses kalender ditolak. Aktifkan izin di pengaturan perangkat.",
      };
    }

    let calendarId: string | null = null;

    if (Platform.OS === "ios") {
      const defaultCalendar = await Calendar.getDefaultCalendarAsync();
      calendarId = defaultCalendar?.id ?? null;
    } else {
      const calendars = await Calendar.getCalendarsAsync(
        Calendar.EntityTypes.EVENT,
      );
      const primaryWritable = calendars.find(
        (cal) => cal.isPrimary && cal.allowsModifications,
      );
      const fallbackWritable = calendars.find((cal) => cal.allowsModifications);
      calendarId = primaryWritable?.id ?? fallbackWritable?.id ?? null;
    }

    if (!calendarId) {
      return {
        success: false,
        message:
          "Tidak ditemukan kalender yang dapat ditulis di perangkat Anda.",
      };
    }

    const baseDate = new Date(booking.created_at);
    const validBaseDate = Number.isNaN(baseDate.getTime())
      ? new Date()
      : baseDate;
    const durasiHari = Math.max(1, Math.trunc(Number(booking.durasi_hari) || 1));

    const returnDate = new Date(validBaseDate.getTime());
    returnDate.setDate(returnDate.getDate() + durasiHari);

    const endDate = new Date(returnDate.getTime() + 60 * 60 * 1000);

    await Calendar.createEventAsync(calendarId, {
      title: "Batas Kembali Sewa - " + booking.paket_nama,
      startDate: returnDate,
      endDate: endDate,
      notes: "Pengingat pengembalian unit TRIO PlayStation.",
    });

    return {
      success: true,
      message: "Pengingat berhasil ditambahkan ke Kalender perangkat.",
    };
  } catch (err: unknown) {
    const errorMessage =
      err instanceof Error
        ? err.message
        : "Terjadi kesalahan saat menyimpan pengingat ke kalender.";
    return {
      success: false,
      message: errorMessage,
    };
  }
}

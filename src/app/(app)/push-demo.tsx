import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { useState } from "react";
import { Button, Platform, StyleSheet, Text, View } from "react-native";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export default function NotifLokalScreen() {
  const [notifId, setNotifId] = useState<string | null>(null);
  const [info, setInfo] = useState<string>("");

  const mintaIzin = async () => {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: AndroidImportance.MAX,
      });
    }

    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      const req = await Notifications.requestPermissionsAsync();
      if (req.status !== "granted") {
        setInfo("Izin notifikasi ditolak");
        return false;
      }
    }
    return true;
  };

  const kirimInstan = async () => {
    const ok = await mintaIzin();
    if (!ok) return;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Notifikasi Lokal",
        body: "Ini pesan notifikasi lokal instan.",
        sound: true,
      },
      trigger: null,
    });
    setInfo("Notif instan terkirim: " + id);
  };

  const kirim5Detik = async () => {
    const ok = await mintaIzin();
    if (!ok) return;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pengingat 5 Detik",
        body: "Waktu pengingat sudah habis.",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        repeats: false,
      },
    });
    setNotifId(id);
    setInfo("Notif 5 detik dijadwalkan: " + id);
  };

  const batalNotif = async () => {
    if (!notifId) return;
    await Notifications.cancelScheduledNotificationAsync(notifId);
    setInfo("Notif dibatalkan: " + notifId);
    setNotifId(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.judul}>Tes Notifikasi Lokal</Text>

      <Button title="Kirim Instan" onPress={kirimInstan} />
      <Button title="Jadwalkan 5 Detik" onPress={kirim5Detik} />
      <Button
        title="Batalkan Notif"
        onPress={batalNotif}
        disabled={!notifId}
      />

      {info !== "" && <Text style={styles.info}>{info}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
    backgroundColor: "#FFFFFF",
  },
  judul: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  info: {
    marginTop: 10,
    fontSize: 13,
  },
});

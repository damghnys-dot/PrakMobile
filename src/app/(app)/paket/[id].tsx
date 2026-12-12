import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAFTAR_PAKET } from "../../../constants/rental";
import { useRental } from "../../../context/RentalContext";
import { PaketRental } from "../../../types/rental";

const SYARAT_SEWA = [
  "Wajib menunjukkan kartu identitas asli (KTP/KTM) yang masih berlaku.",
  "Verifikasi foto identitas dan alamat pengantaran sebelum unit dikirim.",
  "Unit dikembalikan tepat waktu beserta seluruh kelengkapan kabel dan stik.",
  "Kerusakan akibat kelalaian penggunaan menjadi tanggung jawab penyewa.",
];

interface ConsoleSpecs {
  visual: string;
  controller: string;
  storage: string;
}

const getConsoleSpecs = (namaPaket: string): ConsoleSpecs => {
  const lower = namaPaket.toLowerCase();
  if (lower.includes("ps5 pro")) {
    return {
      visual:
        "Teknologi PSSR 4K 60fps super mulus dengan Ray Tracing maksimal untuk detail grafis terbaik",
      controller:
        "2 Stik DualSense Wireless Original dengan Haptic Feedback dan Adaptive Triggers",
      storage:
        "SSD Ultra-High Speed 2 TB menampung banyak game AAA terbaru tanpa antre install",
    };
  }
  if (lower.includes("ps5 slim")) {
    return {
      visual:
        "Mendukung TV 4K HDR hingga 120Hz dengan performa responsif dan desain ringkas",
      controller:
        "2 Stik DualSense Wireless Original dengan Haptic Feedback dan Adaptive Triggers",
      storage:
        "SSD NVMe 1 TB untuk loading super cepat dan akses koleksi game PS5 terbaru",
    };
  }
  if (lower.includes("ps4 pro")) {
    return {
      visual:
        "Mendukung output resolusi 4K dan HDR dengan frame rate lebih stabil",
      controller:
        "2 Stik DualShock 4 Wireless Original presisi dan nyaman untuk mabar",
      storage:
        "Penyimpanan luas terisi penuh koleksi game populer siap main",
    };
  }
  return {
    visual:
      "Full HD 1080p HDR dengan bodi ramping, suara kipas senyap, dan hemat daya",
    controller:
      "2 Stik DualShock 4 Wireless Original dengan kabel HDMI dan power lengkap",
    storage:
      "Terisi penuh koleksi game bola, aksi, dan co-op favorit yang siap langsung dimainkan",
  };
};

export default function DetailPaketScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSelectedPaket } = useRental();
  const { id } = useLocalSearchParams<{ id: string }>();

  const paket: PaketRental | undefined = DAFTAR_PAKET.find(
    (item) => String(item.id) === String(id),
  );

  const formatRupiah = (angka: number): string =>
    `Rp ${angka.toLocaleString("id-ID")}`;

  const handleKembali = () => {
    router.replace("/(app)/(tabs)");
  };

  const handlePilihPaket = () => {
    if (!paket) return;
    setSelectedPaket(paket);
    router.push("/(app)/booking");
  };

  if (!paket) {
    return (
      <View style={styles.notFoundScreen}>
        <StatusBar style="light" />
        <View style={styles.notFoundCard}>
          <View style={styles.notFoundIconCircle}>
            <Ionicons name="alert-circle-outline" size={32} color="#DC2626" />
          </View>
          <Text style={styles.notFoundTitle}>Paket Tidak Ditemukan</Text>
          <Text style={styles.notFoundText}>
            Maaf, paket rental dengan ID &quot;{id}&quot; tidak terdaftar dalam
            katalog TRIO PlayStation.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.notFoundButton,
              pressed && styles.pressedScale,
            ]}
            onPress={handleKembali}
          >
            <Text style={styles.notFoundButtonText}>Kembali ke Beranda</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const isPS5 = paket.konsol.toUpperCase().includes("PS5");
  const consoleSpecs = getConsoleSpecs(paket.namaPaket);
  const bottomBarPadding = insets.bottom > 0 ? insets.bottom : 14;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 112 + bottomBarPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.heroCard}>
            <View
              style={[
                styles.visualBanner,
                isPS5 ? styles.bannerPS5 : styles.bannerPS4,
              ]}
            >
              <View style={styles.bannerBgIcon}>
                <Ionicons
                  name={isPS5 ? "hardware-chip" : "game-controller"}
                  size={112}
                  color={isPS5 ? "#1E293B" : "#2563EB"}
                />
              </View>

              <View style={styles.bannerCenter}>
                <Ionicons
                  name={
                    isPS5 ? "hardware-chip-outline" : "game-controller-outline"
                  }
                  size={44}
                  color="#FFFFFF"
                />
                <Text style={styles.bannerConsoleLabel}>
                  PLAYSTATION {isPS5 ? "5" : "4"}
                </Text>
              </View>

              <View style={styles.bannerTopBadges}>
                <View
                  style={[
                    styles.consoleBadge,
                    isPS5 ? styles.consoleBadgePS5 : styles.consoleBadgePS4,
                  ]}
                >
                  <Text
                    style={[
                      styles.consoleBadgeText,
                      isPS5
                        ? styles.consoleBadgeTextPS5
                        : styles.consoleBadgeTextPS4,
                    ]}
                  >
                    {paket.konsol}
                  </Text>
                </View>

                <View style={styles.durationBadge}>
                  <Ionicons name="time-outline" size={12} color="#FFFFFF" />
                  <Text style={styles.durationBadgeText}>{paket.durasi}</Text>
                </View>
              </View>

              {paket.isPopuler && (
                <View style={styles.popularBadge}>
                  <Ionicons name="flame" size={12} color="#FFFFFF" />
                  <Text style={styles.popularBadgeText}>Terlaris</Text>
                </View>
              )}
            </View>

            <View style={styles.heroBody}>
              <Text style={styles.packageTitle}>{paket.namaPaket}</Text>

              <View style={styles.ratingRow}>
                <Ionicons name="star" size={15} color="#F59E0B" />
                <Text style={styles.ratingScore}>5.0/5.0</Text>
                <Text style={styles.ratingSub}>
                  {" • "}Unit Terawat & Siap Main
                </Text>
              </View>

              <View style={styles.priceNoteBox}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color="#0194F3"
                />
                <Text style={styles.priceNoteText}>
                  Harga sudah termasuk kelengkapan stik, kabel, dan koleksi game
                  pilihan.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Fasilitas Paket</Text>
            <Text style={styles.sectionSubtitle}>
              Kelengkapan unit yang kamu dapatkan selama masa sewa
            </Text>

            <View style={styles.checkList}>
              {paket.fitur.map((fiturItem, index) => (
                <View key={index} style={styles.checkRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color="#10B981"
                  />
                  <Text style={styles.checkText}>{fiturItem}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              Spesifikasi {paket.namaPaket}
            </Text>
            <Text style={styles.sectionSubtitle}>
              Performa prima untuk sesi bermain solo maupun mabar
            </Text>

            <View style={styles.specList}>
              <View style={styles.specCard}>
                <View style={styles.specIconBox}>
                  <Ionicons name="tv-outline" size={18} color="#0194F3" />
                </View>
                <View style={styles.specBody}>
                  <Text style={styles.specLabel}>Visual & Resolusi</Text>
                  <Text style={styles.specValue}>{consoleSpecs.visual}</Text>
                </View>
              </View>

              <View style={styles.specCard}>
                <View style={styles.specIconBox}>
                  <Ionicons
                    name="game-controller-outline"
                    size={18}
                    color="#0194F3"
                  />
                </View>
                <View style={styles.specBody}>
                  <Text style={styles.specLabel}>Kontroler Stik</Text>
                  <Text style={styles.specValue}>
                    {consoleSpecs.controller}
                  </Text>
                </View>
              </View>

              <View style={styles.specCard}>
                <View style={styles.specIconBox}>
                  <Ionicons name="disc-outline" size={18} color="#0194F3" />
                </View>
                <View style={styles.specBody}>
                  <Text style={styles.specLabel}>Penyimpanan & Game</Text>
                  <Text style={styles.specValue}>{consoleSpecs.storage}</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Syarat & Ketentuan Sewa</Text>
            <Text style={styles.sectionSubtitle}>
              Ketentuan ringkas demi kenyamanan bersama
            </Text>

            <View style={styles.checkList}>
              {SYARAT_SEWA.map((item, idx) => (
                <View key={idx} style={styles.checkRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color="#10B981"
                  />
                  <Text style={styles.checkText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.stickyBar, { paddingBottom: bottomBarPadding }]}>
        <View style={styles.stickyInner}>
          <View style={styles.stickyPriceCol}>
            <Text style={styles.stickyLabel}>Mulai dari</Text>
            <View style={styles.stickyPriceRow}>
              <Text style={styles.stickyPrice}>{formatRupiah(paket.harga)}</Text>
              <Text style={styles.stickyDuration}> / hari</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.stickyCtaButton,
              pressed && styles.pressedScale,
            ]}
            onPress={handlePilihPaket}
          >
            <Text style={styles.stickyCtaText}>Pesan Paket Ini</Text>
          </Pressable>
        </View>
      </View>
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
    gap: 14,
  },
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  visualBanner: {
    height: 156,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  bannerPS5: {
    backgroundColor: "#0F172A",
  },
  bannerPS4: {
    backgroundColor: "#1E3A8A",
  },
  bannerBgIcon: {
    position: "absolute",
    right: -12,
    bottom: -18,
  },
  bannerCenter: {
    alignItems: "center",
    gap: 6,
  },
  bannerConsoleLabel: {
    color: "#E0F2FE",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  bannerTopBadges: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    gap: 8,
  },
  consoleBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  consoleBadgePS5: {
    backgroundColor: "#0194F3",
  },
  consoleBadgePS4: {
    backgroundColor: "#FCE7F3",
  },
  consoleBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  consoleBadgeTextPS5: {
    color: "#FFFFFF",
  },
  consoleBadgeTextPS4: {
    color: "#BE185D",
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#0071DC",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  durationBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  popularBadge: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FF5E1F",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  popularBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  heroBody: {
    padding: 16,
  },
  packageTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  ratingScore: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0194F3",
    marginLeft: 4,
  },
  ratingSub: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  priceNoteBox: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  priceNoteText: {
    flex: 1,
    fontSize: 12,
    color: "#334155",
    lineHeight: 17,
    fontWeight: "600",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 14,
  },
  checkList: {
    gap: 10,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  checkText: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    lineHeight: 19,
    fontWeight: "600",
  },
  specList: {
    gap: 10,
  },
  specCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#F4F6F9",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  specIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  specBody: {
    flex: 1,
  },
  specLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },
  specValue: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 17,
  },
  stickyBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 12,
    paddingHorizontal: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 10,
  },
  stickyInner: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  stickyPriceCol: {
    flex: 1,
  },
  stickyLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  stickyPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
  },
  stickyPrice: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FF5E1F",
  },
  stickyDuration: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  stickyCtaButton: {
    backgroundColor: "#0194F3",
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  stickyCtaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  notFoundScreen: {
    flex: 1,
    backgroundColor: "#F4F6F9",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  notFoundCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  notFoundIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 999,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  notFoundText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 18,
  },
  notFoundButton: {
    width: "100%",
    backgroundColor: "#0194F3",
    borderRadius: 12,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

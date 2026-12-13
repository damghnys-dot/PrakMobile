import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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
import { PaketRental, TipeKonsol } from "../../../types/rental";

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

interface ConsoleDetailTheme {
  bannerBg: string;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
  watermarkColor: string;
  watermarkSize: number;
  centerSize: number;
  badgeBg: string;
  badgeText: string;
  bannerLabel: string;
}

const CONSOLE_DETAIL_THEMES: Record<TipeKonsol, ConsoleDetailTheme> = {
  PS5: {
    bannerBg: "#0F172A",
    iconName: "sony-playstation",
    watermarkColor: "#1E293B",
    watermarkSize: 118,
    centerSize: 54,
    badgeBg: "#0194F3",
    badgeText: "#FFFFFF",
    bannerLabel: "PLAYSTATION 5",
  },
  PS4: {
    bannerBg: "#1E3A8A",
    iconName: "sony-playstation",
    watermarkColor: "#2563EB",
    watermarkSize: 118,
    centerSize: 54,
    badgeBg: "#FCE7F3",
    badgeText: "#BE185D",
    bannerLabel: "PLAYSTATION 4",
  },
  PS3: {
    bannerBg: "#155E75",
    iconName: "sony-playstation",
    watermarkColor: "#0E7490",
    watermarkSize: 118,
    centerSize: 54,
    badgeBg: "#CFFAFE",
    badgeText: "#155E75",
    bannerLabel: "PLAYSTATION 3",
  },
  Nintendo: {
    bannerBg: "#B91C1C",
    iconName: "nintendo-switch",
    watermarkColor: "#DC2626",
    watermarkSize: 112,
    centerSize: 48,
    badgeBg: "#FEE2E2",
    badgeText: "#991B1B",
    bannerLabel: "NINTENDO SWITCH",
  },
  Xbox: {
    bannerBg: "#14532D",
    iconName: "microsoft-xbox",
    watermarkColor: "#166534",
    watermarkSize: 112,
    centerSize: 48,
    badgeBg: "#DCFCE7",
    badgeText: "#166534",
    bannerLabel: "XBOX CONSOLE",
  },
};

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
  if (lower.includes("ps3 super slim")) {
    return {
      visual:
        "Output Full HD 1080p HDMI jernih dengan bodi ringkas paling ringan dan suara kipas super senyap",
      controller:
        "2 Stik DualShock 3 Wireless Original responsif dan nyaman untuk bermain bersama",
      storage:
        "Storage 500 GB terisi penuh koleksi game populer, bola, balap, dan klasik siap main",
    };
  }
  if (lower.includes("ps3")) {
    return {
      visual:
        "Output Full HD 1080p HDMI stabil dengan unit tangguh, awet, dan hemat daya listrik",
      controller:
        "2 Stik DualShock 3 Wireless Original lengkap dengan kabel HDMI dan kabel power",
      storage:
        "Full koleksi game klasik favorit serta game bola (PES/FIFA) siap langsung dimainkan",
    };
  }
  if (lower.includes("switch 2")) {
    return {
      visual:
        "Layar 7.9 Inci 1080p 120Hz HDR tajam serta mendukung output TV hingga resolusi 4K via Dock",
      controller:
        "Joy-Con 2 magnetik generasi baru yang presisi, nyaman digenggam, dan mendukung mode multiplayer",
      storage:
        "Storage internal 256 GB super cepat dengan akses koleksi game eksklusif Nintendo Switch 2",
    };
  }
  if (lower.includes("switch oled")) {
    return {
      visual:
        "Layar OLED 7 Inci dengan kontras warna pekat dan hidup, mendukung mode TV, Tabletop, dan Handheld",
      controller:
        "2 Joy-Con Original lengkap dengan Grip dan Strap siap dipakai main berdua atau keluarga",
      storage:
        "Storage internal 64 GB plus Dock berport LAN untuk koneksi stabil dan koleksi game favorit",
    };
  }
  if (lower.includes("switch gen 2")) {
    return {
      visual:
        "Layar sentuh 6.2 Inci hemat baterai dengan dukungan Dock TV 1080p dan kabel HDMI lengkap",
      controller:
        "2 Joy-Con yang bisa dilepas untuk mode co-op santai bersama teman maupun keluarga",
      storage:
        "Terisi koleksi game keluarga dan petualangan Nintendo populer yang langsung siap dimainkan",
    };
  }
  if (lower.includes("switch lite")) {
    return {
      visual:
        "Layar sentuh 5.5 Inci jernih dalam bodi handheld ringkas berbobot hanya 275 gram",
      controller:
        "Kontroler terintegrasi ergonomis dengan D-pad klasik, ideal dibawa bepergian",
      storage:
        "Full game populer terinstal lengkap dengan charger USB-C dan pouch travel pelindung",
    };
  }
  if (lower.includes("ally x")) {
    return {
      visual:
        "Handheld gaming bertenaga Ryzen AI Z2 Extreme dengan layar 7 Inci 1080p 120Hz dan baterai 80Wh",
      controller:
        "Kontroler ergonomis kelas konsol dengan trigger presisi untuk performa game AAA maksimal",
      storage:
        "RAM 24 GB dan SSD 1 TB berkecepatan tinggi dengan akses penuh Xbox Game Pass dan PC Games",
    };
  }
  if (lower.includes("ally")) {
    return {
      visual:
        "Handheld resmi kolaborasi Xbox x ASUS berlayar 7 Inci Full HD 1080p 120Hz super mulus",
      controller:
        "Tata letak tombol khas Xbox nyaman digenggam untuk sesi bermain portabel jangka panjang",
      storage:
        "RAM 16 GB dan SSD 512 GB terintegrasi dengan koleksi Xbox Game Pass serta PC Games",
    };
  }
  if (lower.includes("series x")) {
    return {
      visual:
        "Native 4K hingga 120fps dengan dukungan hardware Ray Tracing untuk tampilan visual paling tajam",
      controller:
        "2 Stik Wireless Xbox Original ergonomis dengan respons rendah untuk pengalaman mabar optimal",
      storage:
        "SSD NVMe 1 TB dengan fitur Quick Resume dan akses penuh ke ribuan judul Xbox Game Pass",
    };
  }
  if (lower.includes("series s")) {
    return {
      visual:
        "Resolusi 1440p hingga 120fps dalam desain konsol putih minimalis yang ringkas dan senyap",
      controller:
        "2 Stik Wireless Xbox Original siap main bersama teman untuk game bola, aksi, dan co-op",
      storage:
        "SSD cepat dengan loading singkat serta akses koleksi game pilihan di Xbox Game Pass",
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

  const theme = CONSOLE_DETAIL_THEMES[paket.konsol];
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
              style={[styles.visualBanner, { backgroundColor: theme.bannerBg }]}
            >
              <View style={styles.bannerBgIcon}>
                <MaterialCommunityIcons
                  name={theme.iconName}
                  size={theme.watermarkSize}
                  color={theme.watermarkColor}
                />
              </View>

              <View style={styles.bannerCenter}>
                <MaterialCommunityIcons
                  name={theme.iconName}
                  size={theme.centerSize}
                  color="#FFFFFF"
                />
                <Text style={styles.bannerConsoleLabel}>
                  {theme.bannerLabel}
                </Text>
              </View>

              <View style={styles.bannerTopBadges}>
                <View
                  style={[
                    styles.consoleBadge,
                    { backgroundColor: theme.badgeBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.consoleBadgeText,
                      { color: theme.badgeText },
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
  consoleBadgeText: {
    fontSize: 11,
    fontWeight: "800",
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

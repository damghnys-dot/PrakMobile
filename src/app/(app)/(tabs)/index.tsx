import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ComponentRef, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { useRental } from "../../../context/RentalContext";
import {
  BerandaRental,
  ConsoleFilter,
} from "../../../features/rental/BerandaRental";
import { PaketRental } from "../../../types/rental";

interface QuickMenuItem {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  circleBg: string;
  iconColor: string;
  onPress: () => void;
}

export default function BerandaTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { selectedPaket, setSelectedPaket } = useRental();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [paketY, setPaketY] = useState<number>(0);
  const [filterKonsol, setFilterKonsol] = useState<ConsoleFilter>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const callsignMeta = user?.user_metadata?.callsign;
  const memberName =
    typeof callsignMeta === "string" && callsignMeta.trim().length > 0
      ? callsignMeta.trim()
      : user?.email?.split("@")[0] || "Member";

  const scrollToPaket = () => {
    const targetY = paketY > 0 ? paketY : 420;
    scrollRef.current?.scrollTo({
      y: targetY,
      animated: true,
    });
  };

  const handleSelectPaket = (paket: PaketRental) => {
    setSelectedPaket(paket);
    router.push("/(app)/booking");
  };

  const quickMenuRow1: QuickMenuItem[] = [
    {
      id: "ps4",
      label: "Sewa PS4",
      icon: "game-controller",
      circleBg: "#1D4ED8",
      iconColor: "#FFFFFF",
      onPress: () => {
        setFilterKonsol("PS4");
        scrollToPaket();
      },
    },
    {
      id: "ps5",
      label: "Sewa PS5",
      icon: "hardware-chip",
      circleBg: "#0284C7",
      iconColor: "#FFFFFF",
      onPress: () => {
        setFilterKonsol("PS5");
        scrollToPaket();
      },
    },
    {
      id: "mingguan",
      label: "Mingguan",
      icon: "calendar",
      circleBg: "#F97316",
      iconColor: "#FFFFFF",
      onPress: () => router.push("/(app)/paket/4"),
    },
    {
      id: "booking",
      label: "Booking",
      icon: "flash",
      circleBg: "#10B981",
      iconColor: "#FFFFFF",
      onPress: () => router.push("/(app)/booking"),
    },
  ];

  const quickMenuRow2: QuickMenuItem[] = [
    {
      id: "katalog",
      label: "Katalog Game",
      icon: "disc",
      circleBg: "#EFF6FF",
      iconColor: "#0194F3",
      onPress: () => router.push("/(app)/(tabs)/katalog"),
    },
    {
      id: "pesanan",
      label: "Pesanan",
      icon: "receipt",
      circleBg: "#FEF3C7",
      iconColor: "#D97706",
      onPress: () => router.push("/(app)/(tabs)/pesanan"),
    },
    {
      id: "verifikasi",
      label: "Verifikasi",
      icon: "camera",
      circleBg: "#ECFDF5",
      iconColor: "#059669",
      onPress: () => router.push("/(app)/kamera"),
    },
    {
      id: "tentang",
      label: "Tentang",
      icon: "information-circle",
      circleBg: "#F1F5F9",
      iconColor: "#475569",
      onPress: () => router.push("/(app)/tentang"),
    },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.blueHeader, { paddingTop: insets.top + 10 }]}>
          <View style={styles.headerContainer}>
            <View style={styles.topRow}>
              <View style={styles.brandGroup}>
                <Ionicons name="game-controller" size={24} color="#FFFFFF" />
                <Text style={styles.brandText}>TRIO PlayStation</Text>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.iconActionBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => router.push("/(app)/(tabs)/pesanan")}
                  hitSlop={8}
                >
                  <Ionicons name="receipt-outline" size={20} color="#FFFFFF" />
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.iconActionBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => router.push("/(app)/(tabs)/akun")}
                  hitSlop={8}
                >
                  <Ionicons
                    name="person-circle-outline"
                    size={22}
                    color="#FFFFFF"
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.memberStrip}>
              <View style={styles.stripItem}>
                <Ionicons name="person-outline" size={14} color="#FFFFFF" />
                <Text style={styles.stripText} numberOfLines={1}>
                  Halo, {memberName}
                </Text>
              </View>

              <View style={styles.stripDivider} />

              <View style={styles.stripItem}>
                <Ionicons name="location-outline" size={14} color="#FFFFFF" />
                <Text style={styles.stripText} numberOfLines={1}>
                  Area Malang
                </Text>
              </View>

              <View style={styles.stripDivider} />

              <View style={styles.stripItem}>
                <Ionicons name="time-outline" size={14} color="#FFFFFF" />
                <Text style={styles.stripText} numberOfLines={1}>
                  Buka 09-24 WIB
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.floatingSection}>
          <View style={styles.quickMenuCard}>
            <View style={styles.quickMenuRow}>
              {quickMenuRow1.map((item) => (
                <Pressable
                  key={item.id}
                  style={({ pressed }) => [
                    styles.quickMenuItem,
                    pressed && styles.pressedScale,
                  ]}
                  onPress={item.onPress}
                >
                  <View
                    style={[
                      styles.quickMenuCircle,
                      { backgroundColor: item.circleBg },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={22}
                      color={item.iconColor}
                    />
                  </View>
                  <Text style={styles.quickMenuLabel} numberOfLines={2}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.quickMenuRow, styles.quickMenuRowSecond]}>
              {quickMenuRow2.map((item) => (
                <Pressable
                  key={item.id}
                  style={({ pressed }) => [
                    styles.quickMenuItem,
                    pressed && styles.pressedScale,
                  ]}
                  onPress={item.onPress}
                >
                  <View
                    style={[
                      styles.quickMenuCircle,
                      { backgroundColor: item.circleBg },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={21}
                      color={item.iconColor}
                    />
                  </View>
                  <Text style={styles.quickMenuLabel} numberOfLines={2}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Cari paket PS4, PS5, harian, mingguan..."
              placeholderTextColor="#94A3B8"
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={() => setSearchQuery("")}
                hitSlop={8}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <Ionicons name="close-circle" size={19} color="#94A3B8" />
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.promoSection}>
          <Text style={styles.promoSectionTitle}>Promo Untukmu</Text>

          <View style={styles.promoRow}>
            <Pressable
              style={({ pressed }) => [
                styles.promoCard,
                styles.promoCardLeft,
                pressed && styles.pressedScale,
              ]}
              onPress={() => router.push("/(app)/paket/4")}
            >
              <View style={styles.promoBadgeOrange}>
                <Text style={styles.promoBadgeOrangeText}>HEMAT MINGGUAN</Text>
              </View>
              <Text style={styles.promoTitle} numberOfLines={1}>
                PS5 Spartan King
              </Text>
              <Text style={styles.promoSubtitle} numberOfLines={2}>
                7 Hari + Gratis Antar Jemput
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.promoCard,
                styles.promoCardRight,
                pressed && styles.pressedScale,
              ]}
              onPress={() => router.push("/(app)/paket/2")}
            >
              <View style={styles.promoBadgeYellow}>
                <Text style={styles.promoBadgeYellowText}>TERLARIS</Text>
              </View>
              <Text style={styles.promoTitle} numberOfLines={1}>
                PS5 Spartan Ultra
              </Text>
              <Text style={styles.promoSubtitle} numberOfLines={2}>
                2 Stik DualSense & Support 4K
              </Text>
            </Pressable>
          </View>
        </View>

        <BerandaRental
          onPaketSectionLayout={(y) => setPaketY(y)}
          selectedPaket={selectedPaket}
          onSelectPaket={handleSelectPaket}
          filterKonsol={filterKonsol}
          onChangeFilterKonsol={setFilterKonsol}
          searchQuery={searchQuery}
          onResetSearch={() => setSearchQuery("")}
        />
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
    paddingBottom: 32,
  },
  blueHeader: {
    backgroundColor: "#0194F3",
    paddingBottom: 56,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContainer: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingHorizontal: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  brandGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: "#0071DC",
    alignItems: "center",
    justifyContent: "center",
  },
  memberStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0071DC",
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    gap: 8,
  },
  stripItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  stripText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    flexShrink: 1,
  },
  stripDivider: {
    width: 1,
    height: 14,
    backgroundColor: "#38BDF8",
  },
  floatingSection: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingHorizontal: 16,
    marginTop: -40,
  },
  quickMenuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  quickMenuRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickMenuRowSecond: {
    marginTop: 14,
  },
  quickMenuItem: {
    width: "25%",
    alignItems: "center",
    paddingHorizontal: 4,
    minHeight: 44,
  },
  quickMenuCircle: {
    width: 46,
    height: 46,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  quickMenuLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1E293B",
    textAlign: "center",
    lineHeight: 15,
  },
  searchBar: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    height: 46,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    paddingVertical: 0,
  },
  promoSection: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingHorizontal: 16,
    marginTop: 22,
  },
  promoSectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },
  promoRow: {
    flexDirection: "row",
    gap: 12,
  },
  promoCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    minHeight: 112,
    justifyContent: "space-between",
  },
  promoCardLeft: {
    backgroundColor: "#00439C",
  },
  promoCardRight: {
    backgroundColor: "#0284C7",
  },
  promoBadgeOrange: {
    alignSelf: "flex-start",
    backgroundColor: "#FF5E1F",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginBottom: 8,
  },
  promoBadgeOrangeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  promoBadgeYellow: {
    alignSelf: "flex-start",
    backgroundColor: "#FEF3C7",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginBottom: 8,
  },
  promoBadgeYellowText: {
    color: "#B45309",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  promoTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 3,
  },
  promoSubtitle: {
    color: "#E0F2FE",
    fontSize: 11,
    fontWeight: "500",
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});

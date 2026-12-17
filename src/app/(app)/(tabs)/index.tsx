import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ComponentRef, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { useAuth } from "../../../context/AuthContext";
import { useRental } from "../../../context/RentalContext";
import {
  BerandaRental,
  ConsoleFilter,
} from "../../../features/rental/BerandaRental";
import { PaketRental } from "../../../types/rental";

type QuickMenuItem =
  | {
      id: string;
      label: string;
      iconFamily?: "ionicons";
      icon: keyof typeof Ionicons.glyphMap;
      circleBg: string;
      iconColor: string;
      onPress: () => void;
    }
  | {
      id: string;
      label: string;
      iconFamily: "mci";
      icon: keyof typeof MaterialCommunityIcons.glyphMap;
      circleBg: string;
      iconColor: string;
      onPress: () => void;
    };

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

  const avatarUrlMeta = user?.user_metadata?.avatar_url;
  const avatarUrl =
    typeof avatarUrlMeta === "string" && avatarUrlMeta.trim().length > 0
      ? avatarUrlMeta.trim()
      : null;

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

  const quickMenuItems: QuickMenuItem[] = [
    {
      id: "ps3",
      label: "Sewa PS3",
      iconFamily: "mci",
      icon: "sony-playstation",
      circleBg: "#0891B2",
      iconColor: "#FFFFFF",
      onPress: () => {
        setFilterKonsol("PS3");
        scrollToPaket();
      },
    },
    {
      id: "ps4",
      label: "Sewa PS4",
      iconFamily: "mci",
      icon: "sony-playstation",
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
      iconFamily: "mci",
      icon: "sony-playstation",
      circleBg: "#0F172A",
      iconColor: "#FFFFFF",
      onPress: () => {
        setFilterKonsol("PS5");
        scrollToPaket();
      },
    },
    {
      id: "nintendo",
      label: "Nintendo",
      iconFamily: "mci",
      icon: "nintendo-switch",
      circleBg: "#DC2626",
      iconColor: "#FFFFFF",
      onPress: () => {
        setFilterKonsol("Nintendo");
        scrollToPaket();
      },
    },
    {
      id: "xbox",
      label: "Xbox",
      iconFamily: "mci",
      icon: "microsoft-xbox",
      circleBg: "#15803D",
      iconColor: "#FFFFFF",
      onPress: () => {
        setFilterKonsol("Xbox");
        scrollToPaket();
      },
    },
    {
      id: "booking",
      label: "Booking",
      icon: "flash",
      circleBg: "#10B981",
      iconColor: "#FFFFFF",
      onPress: () => router.push("/(app)/booking"),
    },
    {
      id: "katalog",
      label: "Katalog Game",
      icon: "disc",
      circleBg: "#0284C7",
      iconColor: "#FFFFFF",
      onPress: () => router.push("/(app)/(tabs)/katalog"),
    },
    {
      id: "pesanan",
      label: "Pesanan",
      icon: "receipt",
      circleBg: "#F59E0B",
      iconColor: "#FFFFFF",
      onPress: () => router.push("/(app)/(tabs)/pesanan"),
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
                <View style={styles.brandLogoGlow}>
                  <Svg width={30} height={30} viewBox="0 0 32 32" fill="none">
                    <Defs>
                      <LinearGradient
                        id="controllerPurpleGlow"
                        x1="0%"
                        y1="0%"
                        x2="0%"
                        y2="100%"
                      >
                        <Stop offset="0%" stopColor="#F5D0FE" />
                        <Stop offset="50%" stopColor="#D946EF" />
                        <Stop offset="100%" stopColor="#9333EA" />
                      </LinearGradient>
                    </Defs>
                    <Path
                      d="M9.5 8H22.5C25.4 8 27.6 10.1 28.1 13L29.4 20.4C29.9 23.1 27.9 25.4 25.3 25.4C23.9 25.4 22.6 24.7 21.8 23.5L19.8 20.5H12.2L10.2 23.5C9.4 24.7 8.1 25.4 6.7 25.4C4.1 25.4 2.1 23.1 2.6 20.4L3.9 13C4.4 10.1 6.6 8 9.5 8Z"
                      fill="url(#controllerPurpleGlow)"
                      stroke="#FDF4FF"
                      strokeWidth={0.8}
                    />
                    <Rect
                      x={7.6}
                      y={13.5}
                      width={4.8}
                      height={2}
                      rx={0.8}
                      fill="#FFFFFF"
                    />
                    <Rect
                      x={9}
                      y={12.1}
                      width={2}
                      height={4.8}
                      rx={0.8}
                      fill="#FFFFFF"
                    />
                    <Circle cx={22} cy={12.5} r={1.15} fill="#FFFFFF" />
                    <Circle cx={22} cy={16.5} r={1.15} fill="#FFFFFF" />
                    <Circle cx={20} cy={14.5} r={1.15} fill="#FDF4FF" />
                    <Circle cx={24} cy={14.5} r={1.15} fill="#FDF4FF" />
                  </Svg>
                </View>
                <Text style={styles.brandText}>TRIO PlayStation</Text>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.iconActionBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => router.push("/(app)/notifikasi")}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Pusat Notifikasi"
                >
                  <Ionicons
                    name="notifications-outline"
                    size={22}
                    color="#FFFFFF"
                  />
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.iconActionBtn,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => router.push("/(app)/(tabs)/akun")}
                  hitSlop={8}
                >
                  {avatarUrl !== null ? (
                    <Image
                      source={{ uri: avatarUrl }}
                      style={styles.headerAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Ionicons
                      name="person-circle-outline"
                      size={24}
                      color="#FFFFFF"
                    />
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.memberStrip}>
              <View style={styles.stripItem}>
                <Ionicons name="person-outline" size={14} color="#FFFFFF" />
                <Text
                  style={styles.stripText}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  Halo, {memberName}
                </Text>
              </View>

              <View style={styles.stripDivider} />

              <View style={styles.stripItem}>
                <Ionicons name="location-outline" size={14} color="#FFFFFF" />
                <Text
                  style={styles.stripText}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  Area Malang
                </Text>
              </View>

              <View style={styles.stripDivider} />

              <View style={styles.stripItem}>
                <Ionicons name="time-outline" size={14} color="#FFFFFF" />
                <Text
                  style={styles.stripText}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  09.00-24.00
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.floatingSection}>
          <View style={styles.quickMenuCard}>
            <View style={styles.quickMenuGrid}>
              {quickMenuItems.map((item) => (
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
                    {item.iconFamily === "mci" ? (
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={24}
                        color={item.iconColor}
                      />
                    ) : (
                      <Ionicons
                        name={item.icon}
                        size={21}
                        color={item.iconColor}
                      />
                    )}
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
              placeholder="Cari PS5 Pro, Switch 2, Xbox Series X..."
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
                <Text style={styles.promoBadgeOrangeText}>FLAGSHIP 4K</Text>
              </View>
              <Text style={styles.promoTitle} numberOfLines={1}>
                PS5 Pro
              </Text>
              <Text style={styles.promoSubtitle} numberOfLines={2}>
                SSD 2 TB + Gratis Antar Jemput
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.promoCard,
                styles.promoCardRight,
                pressed && styles.pressedScale,
              ]}
              onPress={() => router.push("/(app)/paket/3")}
            >
              <View style={styles.promoBadgeYellow}>
                <Text style={styles.promoBadgeYellowText}>TERLARIS</Text>
              </View>
              <Text style={styles.promoTitle} numberOfLines={1}>
                PS5 Slim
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
  brandLogoGlow: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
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
  headerAvatarImage: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  memberStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0071DC",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  stripItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 4,
  },
  stripText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    includeFontPadding: false,
    flexShrink: 1,
  },
  stripDivider: {
    width: 1,
    height: 14,
    backgroundColor: "#60A5FA",
    marginHorizontal: 4,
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
    paddingTop: 16,
    paddingBottom: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  quickMenuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  quickMenuItem: {
    width: "25%",
    alignItems: "center",
    paddingHorizontal: 4,
    marginBottom: 14,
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

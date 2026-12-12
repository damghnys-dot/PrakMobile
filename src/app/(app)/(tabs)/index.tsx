import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";
import { useRental } from "../../../context/RentalContext";
import { BerandaRental } from "../../../features/rental/BerandaRental";
import { PaketRental } from "../../../types/rental";

export default function BerandaTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { selectedPaket, setSelectedPaket } = useRental();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [paketY, setPaketY] = useState<number>(0);

  const callsignMeta = user?.user_metadata?.callsign;
  const memberName =
    typeof callsignMeta === "string" && callsignMeta.trim().length > 0
      ? callsignMeta.trim()
      : user?.email || "Member TRIO";
  const memberInitial = memberName.charAt(0).toUpperCase() || "M";

  const handleOpenBooking = () => {
    router.push("/(app)/booking");
  };

  const handleSelectPaket = (paket: PaketRental) => {
    setSelectedPaket(paket);
    router.push("/(app)/booking");
  };

  const scrollToPaket = () => {
    const targetY = paketY > 0 ? paketY : 360;
    scrollRef.current?.scrollTo({
      y: targetY,
      animated: true,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerInner}>
          <View style={styles.brandRow}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.brandMain}>TRIO</Text>
              <Text style={styles.brandSub}>PLAYSTATION</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.profilePill,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(app)/(tabs)/akun")}
            hitSlop={8}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>{memberInitial}</Text>
            </View>
            <Text style={styles.memberNameText} numberOfLines={1}>
              {memberName}
            </Text>
            <Ionicons name="chevron-forward" size={14} color="#0071DC" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <BerandaRental
          onPesanSekarang={handleOpenBooking}
          onLihatPaket={scrollToPaket}
          onPaketSectionLayout={(y) => setPaketY(y)}
          selectedPaket={selectedPaket}
          onSelectPaket={handleSelectPaket}
        />

        <View style={styles.ctaWrapper}>
          <View style={styles.ctaCard}>
            <View style={styles.ctaTextCol}>
              <Text style={styles.ctaBadge}>BOOKING CEPAT</Text>
              <Text style={styles.ctaTitle}>Siap Main PlayStation Hari Ini?</Text>
              <Text style={styles.ctaSubtitle}>
                Pilih jadwal sewa, tandai lokasi GPS pengantaran, dan simpan
                pengingat kalender langsung dari form pemesanan.
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.ctaButton,
                pressed && styles.pressedScale,
              ]}
              onPress={handleOpenBooking}
            >
              <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
              <Text style={styles.ctaButtonText}>Buka Form Pemesanan</Text>
            </Pressable>
          </View>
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
  header: {
    backgroundColor: "#0194F3",
    paddingBottom: 14,
    paddingHorizontal: 16,
  },
  headerInner: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoImage: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  brandMain: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  brandSub: {
    color: "#E0F2FE",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  profilePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 10,
    gap: 6,
    minHeight: 44,
    maxWidth: 168,
  },
  avatarCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: "#0071DC",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  memberNameText: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  ctaWrapper: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: 16,
    marginTop: 20,
  },
  ctaCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  ctaTextCol: {
    marginBottom: 14,
  },
  ctaBadge: {
    fontSize: 10,
    fontWeight: "800",
    color: "#FF5E1F",
    letterSpacing: 1,
    marginBottom: 4,
  },
  ctaTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  ctaSubtitle: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 19,
  },
  ctaButton: {
    backgroundColor: "#FF5E1F",
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

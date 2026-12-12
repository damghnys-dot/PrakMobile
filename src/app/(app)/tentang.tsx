import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  PENGALAMAN_DATA,
  PROFILE_DATA,
  SKILLS_DATA,
} from "../../constants/rental";
import { PengalamanItem, SkillItem } from "../../types/rental";

export default function TentangScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<"keahlian" | "pengalaman">(
    "keahlian",
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.profileCard}>
            <View style={styles.topStrip} />
            <View style={styles.profileBody}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>TENTANG KAMI</Text>
              </View>

              <Text style={styles.businessName}>{PROFILE_DATA.nama}</Text>
              <Text style={styles.businessTagline}>{PROFILE_DATA.sebutan}</Text>

              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={15} color="#0071DC" />
                <Text style={styles.locationText}>{PROFILE_DATA.lokasi}</Text>
              </View>

              <Text style={styles.bioText}>{PROFILE_DATA.bio}</Text>

              <View style={styles.infoGrid}>
                <View style={styles.infoTile}>
                  <Text style={styles.infoLabel}>JAM OPERASIONAL</Text>
                  <Text style={styles.infoValue}>
                    Buka 24 Jam (Setiap Hari)
                  </Text>
                </View>
                <View style={styles.infoTile}>
                  <Text style={styles.infoLabel}>SISTEM SEWA</Text>
                  <Text style={styles.infoValue}>
                    Main di Tempat & Bawa Pulang
                  </Text>
                </View>
                <View style={styles.infoTile}>
                  <Text style={styles.infoLabel}>AREA LAYANAN</Text>
                  <Text style={styles.infoValue}>
                    Kota Malang & Sekitarnya
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.tabBar}>
            <Pressable
              style={({ pressed }) => [
                styles.tabButton,
                activeTab === "keahlian" && styles.tabButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => setActiveTab("keahlian")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === "keahlian" && styles.tabButtonTextActive,
                ]}
              >
                Fasilitas & Unit
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.tabButton,
                activeTab === "pengalaman" && styles.tabButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => setActiveTab("pengalaman")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === "pengalaman" && styles.tabButtonTextActive,
                ]}
              >
                Keunggulan Layanan
              </Text>
            </Pressable>
          </View>

          {activeTab === "keahlian" ? (
            <View style={styles.listStack}>
              {SKILLS_DATA.map((item: SkillItem) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{item.nama}</Text>
                    <View style={styles.itemTag}>
                      <Text style={styles.itemTagText}>{item.tingkat}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemDescription}>{item.deskripsi}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.listStack}>
              {PENGALAMAN_DATA.map((item: PengalamanItem) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{item.peran}</Text>
                    <View style={styles.itemTagOrange}>
                      <Text style={styles.itemTagOrangeText}>{item.tahun}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemOrg}>{item.instansi}</Text>
                  <Text style={styles.itemDescription}>{item.deskripsi}</Text>
                </View>
              ))}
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
    gap: 14,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  topStrip: {
    height: 6,
    backgroundColor: "#0194F3",
  },
  profileBody: {
    padding: 18,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#EBF5FF",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0071DC",
    letterSpacing: 1,
  },
  businessName: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
  },
  businessTagline: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0194F3",
    marginTop: 2,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0071DC",
  },
  bioText: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 16,
  },
  infoGrid: {
    gap: 10,
  },
  infoTile: {
    backgroundColor: "#F4F6F9",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 4,
  },
  tabButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  tabButtonActive: {
    backgroundColor: "#0194F3",
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
  },
  tabButtonTextActive: {
    color: "#FFFFFF",
  },
  listStack: {
    gap: 10,
  },
  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    flex: 1,
  },
  itemTag: {
    backgroundColor: "#EBF5FF",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  itemTagText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0071DC",
  },
  itemTagOrange: {
    backgroundColor: "#FFF3ED",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  itemTagOrangeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FF5E1F",
  },
  itemOrg: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0194F3",
    marginBottom: 6,
  },
  itemDescription: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.75,
  },
});

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { DAFTAR_PAKET } from "../../constants/rental";
import { useRental } from "../../context/RentalContext";
import { PaketRental, TipeKonsol } from "../../types/rental";

export type ConsoleFilter =
  | "Semua"
  | "PS3"
  | "PS4"
  | "PS5"
  | "Nintendo"
  | "Xbox";

export interface BerandaRentalProps {
  onPesanSekarang?: () => void;
  onLihatPaket?: () => void;
  onPaketSectionLayout?: (y: number) => void;
  selectedPaket?: PaketRental | null;
  onSelectPaket?: (paket: PaketRental) => void;
  filterKonsol?: ConsoleFilter;
  onChangeFilterKonsol?: (filter: ConsoleFilter) => void;
  searchQuery?: string;
  onResetSearch?: () => void;
}

const FILTER_OPTIONS: { label: string; value: ConsoleFilter }[] = [
  { label: "Semua", value: "Semua" },
  { label: "PS3", value: "PS3" },
  { label: "PS4", value: "PS4" },
  { label: "PS5", value: "PS5" },
  { label: "Nintendo", value: "Nintendo" },
  { label: "Xbox", value: "Xbox" },
];

interface ConsoleBannerTheme {
  bannerBg: string;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
  watermarkColor: string;
  watermarkSize: number;
  centerSize: number;
  badgeBg: string;
  badgeText: string;
}

const CONSOLE_BANNER_THEMES: Record<TipeKonsol, ConsoleBannerTheme> = {
  PS5: {
    bannerBg: "#0F172A",
    iconName: "sony-playstation",
    watermarkColor: "#1E293B",
    watermarkSize: 82,
    centerSize: 42,
    badgeBg: "#0194F3",
    badgeText: "#FFFFFF",
  },
  PS4: {
    bannerBg: "#1E3A8A",
    iconName: "sony-playstation",
    watermarkColor: "#2563EB",
    watermarkSize: 82,
    centerSize: 42,
    badgeBg: "#FCE7F3",
    badgeText: "#BE185D",
  },
  PS3: {
    bannerBg: "#155E75",
    iconName: "sony-playstation",
    watermarkColor: "#0E7490",
    watermarkSize: 82,
    centerSize: 42,
    badgeBg: "#CFFAFE",
    badgeText: "#155E75",
  },
  Nintendo: {
    bannerBg: "#B91C1C",
    iconName: "nintendo-switch",
    watermarkColor: "#DC2626",
    watermarkSize: 76,
    centerSize: 36,
    badgeBg: "#FEE2E2",
    badgeText: "#991B1B",
  },
  Xbox: {
    bannerBg: "#14532D",
    iconName: "microsoft-xbox",
    watermarkColor: "#166534",
    watermarkSize: 76,
    centerSize: 36,
    badgeBg: "#DCFCE7",
    badgeText: "#166534",
  },
};

const formatRupiah = (angka: number): string =>
  `Rp ${angka.toLocaleString("id-ID")}`;

export const BerandaRental: React.FC<BerandaRentalProps> = ({
  onPaketSectionLayout,
  selectedPaket,
  onSelectPaket,
  filterKonsol: controlledFilter,
  onChangeFilterKonsol,
  searchQuery = "",
  onResetSearch,
}) => {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const {
    selectedPaket: contextSelectedPaket,
    setSelectedPaket: contextSetSelectedPaket,
  } = useRental();

  const [internalFilter, setInternalFilter] = useState<ConsoleFilter>("Semua");
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null,
  );

  const activeFilter = controlledFilter ?? internalFilter;
  const setActiveFilter = (next: ConsoleFilter) => {
    if (onChangeFilterKonsol) {
      onChangeFilterKonsol(next);
    } else {
      setInternalFilter(next);
    }
  };

  const filteredPaket = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    return DAFTAR_PAKET.filter((item) => {
      const matchKonsol =
        activeFilter === "Semua" || item.konsol === activeFilter;
      if (!matchKonsol) {
        return false;
      }

      if (!keyword) {
        return true;
      }

      const haystack = [
        item.namaPaket,
        item.konsol,
        item.durasi,
        ...item.fitur,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [activeFilter, searchQuery]);

  const currentSelectedId =
    selectedPaket !== undefined
      ? selectedPaket?.id
      : (contextSelectedPaket?.id ?? internalSelectedId);

  const handlePesanPaket = (paket: PaketRental) => {
    setInternalSelectedId(paket.id);
    contextSetSelectedPaket(paket);
    onSelectPaket?.(paket);
  };

  const handleOpenDetail = (paket: PaketRental) => {
    router.push(`/(app)/paket/${paket.id}`);
  };

  const handleReset = () => {
    setActiveFilter("Semua");
    onResetSearch?.();
  };

  const horizontalPadding = 16;
  const maxContainerWidth = 960;
  const containerWidth =
    Math.min(width, maxContainerWidth) - horizontalPadding * 2;
  const columns = width >= 900 ? 4 : width >= 768 ? 3 : 2;
  const gridGap = 12;
  const cardWidth = Math.max(
    140,
    Math.floor((containerWidth - gridGap * (columns - 1)) / columns),
  );

  return (
    <View
      style={styles.sectionWrapper}
      onLayout={(event) => {
        onPaketSectionLayout?.(event.nativeEvent.layout.y);
      }}
    >
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Pilihan Paket Rental</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {filteredPaket.length} Paket
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeFilter === option.value;
            return (
              <Pressable
                key={option.value}
                style={({ pressed }) => [
                  styles.filterChip,
                  isActive && styles.filterChipActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => setActiveFilter(option.value)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {filteredPaket.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="search-outline" size={28} color="#0194F3" />
          </View>
          <Text style={styles.emptyTitle}>Paket tidak ditemukan</Text>
          <Text style={styles.emptySubtitle}>
            Coba gunakan kata kunci lain seperti PS5 Pro, Switch 2, Xbox Series
            X, atau PS3 Slim.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.pressedScale,
            ]}
            onPress={handleReset}
          >
            <Text style={styles.resetButtonText}>Reset Pencarian</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.gridContainer}>
          {filteredPaket.map((paket) => {
            const theme = CONSOLE_BANNER_THEMES[paket.konsol];
            const isSelected = currentSelectedId === paket.id;

            return (
              <Pressable
                key={paket.id}
                style={({ pressed }) => [
                  styles.card,
                  { width: cardWidth },
                  isSelected && styles.cardSelected,
                  pressed && styles.pressedCard,
                ]}
                onPress={() => handleOpenDetail(paket)}
              >
                <View
                  style={[styles.banner, { backgroundColor: theme.bannerBg }]}
                >
                  <View style={styles.bannerBgIcon}>
                    <MaterialCommunityIcons
                      name={theme.iconName}
                      size={theme.watermarkSize}
                      color={theme.watermarkColor}
                    />
                  </View>

                  <View style={styles.bannerCenterMark}>
                    <MaterialCommunityIcons
                      name={theme.iconName}
                      size={theme.centerSize}
                      color="#FFFFFF"
                    />
                    <Text style={styles.bannerSubLabel}>{paket.konsol}</Text>
                  </View>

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

                  {paket.isPopuler && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularBadgeText}>Terlaris</Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardBody}>
                  <Text style={styles.packageTitle} numberOfLines={2}>
                    {paket.namaPaket}
                  </Text>

                  <View style={styles.priceBlock}>
                    <View style={styles.priceRow}>
                      <Text style={styles.priceText} numberOfLines={1}>
                        {formatRupiah(paket.harga)}
                      </Text>
                      <Text style={styles.priceUnitText}> / hari</Text>
                    </View>
                    <Text style={styles.specialLabel} numberOfLines={1}>
                      Harga Spesial Aplikasi
                    </Text>
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      styles.orderButton,
                      isSelected && styles.orderButtonSelected,
                      pressed && styles.pressedScale,
                    ]}
                    onPress={(event) => {
                      event.stopPropagation();
                      handlePesanPaket(paket);
                    }}
                  >
                    <Text style={styles.orderButtonText}>Pesan</Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionWrapper: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingHorizontal: 16,
    marginTop: 22,
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  countPill: {
    backgroundColor: "#EBF5FF",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0071DC",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 4,
  },
  filterChip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    paddingHorizontal: 16,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: "#0194F3",
    borderColor: "#0194F3",
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSelected: {
    borderColor: "#0194F3",
    borderWidth: 1.5,
  },
  banner: {
    height: 108,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  bannerBgIcon: {
    position: "absolute",
    right: -10,
    bottom: -14,
  },
  bannerCenterMark: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  bannerSubLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#CBD5E1",
    letterSpacing: 1.2,
  },
  consoleBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  consoleBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },
  popularBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "#FF5E1F",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  popularBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  cardBody: {
    padding: 12,
  },
  packageTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
    lineHeight: 19,
    minHeight: 38,
    marginBottom: 8,
  },
  priceBlock: {
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
  },
  priceText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FF5E1F",
  },
  priceUnitText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  specialLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#0194F3",
    marginTop: 1,
  },
  orderButton: {
    backgroundColor: "#0194F3",
    borderRadius: 8,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  orderButtonSelected: {
    backgroundColor: "#0071DC",
  },
  orderButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: "#EBF5FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 16,
  },
  resetButton: {
    backgroundColor: "#0194F3",
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  resetButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.75,
  },
  pressedCard: {
    opacity: 0.9,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});

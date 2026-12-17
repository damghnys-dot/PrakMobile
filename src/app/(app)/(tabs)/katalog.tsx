import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ErrorMessage from "../../../components/ErrorMessage";
import Loading from "../../../components/Loading";
import { DAFTAR_PAKET } from "../../../constants/rental";
import {
  cekKetersediaanUnitPS,
  fetchKatalogGame,
} from "../../../services/rentalApiService";
import { PlayStationGame } from "../../../types/game";
import { TipeKonsol } from "../../../types/rental";

type BrandFilter = "Semua" | "PlayStation" | "Nintendo" | "Xbox";

interface UnitBrandVisual {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  badgeBg: string;
  badgeText: string;
  brand: Exclude<BrandFilter, "Semua">;
}

const getUnitBrandVisual = (konsol: TipeKonsol): UnitBrandVisual => {
  if (konsol === "Nintendo") {
    return {
      icon: "nintendo-switch",
      color: "#DC2626",
      badgeBg: "#FEE2E2",
      badgeText: "#991B1B",
      brand: "Nintendo",
    };
  }
  if (konsol === "Xbox") {
    return {
      icon: "microsoft-xbox",
      color: "#15803D",
      badgeBg: "#DCFCE7",
      badgeText: "#166534",
      brand: "Xbox",
    };
  }
  return {
    icon: "sony-playstation",
    color: "#1D4ED8",
    badgeBg: "#EFF6FF",
    badgeText: "#1D4ED8",
    brand: "PlayStation",
  };
};

const BRAND_FILTER_TABS: BrandFilter[] = [
  "Semua",
  "PlayStation",
  "Nintendo",
  "Xbox",
];

const formatRupiah = (angka: number): string =>
  `Rp ${angka.toLocaleString("id-ID")}`;

export default function KatalogScreen() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const [gameList, setGameList] = useState<PlayStationGame[]>([]);
  const [loadingGame, setLoadingGame] = useState<boolean>(true);
  const [errorGame, setErrorGame] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [selectedUnit, setSelectedUnit] = useState<string>(
    DAFTAR_PAKET[0]?.namaPaket || "PS4 Slim",
  );
  const [showUnitModal, setShowUnitModal] = useState<boolean>(false);
  const [unitBrandFilter, setUnitBrandFilter] = useState<BrandFilter>("Semua");
  const [durasiHariInput, setDurasiHariInput] = useState<string>("3");
  const [checkingStok, setCheckingStok] = useState<boolean>(false);
  const [hasilCek, setHasilCek] = useState<string | null>(null);
  const [errorCek, setErrorCek] = useState<string | null>(null);

  const selectedPaketObj = useMemo(
    () =>
      DAFTAR_PAKET.find((item) => item.namaPaket === selectedUnit) ??
      DAFTAR_PAKET[0],
    [selectedUnit],
  );

  const selectedVisual = getUnitBrandVisual(selectedPaketObj?.konsol ?? "PS4");

  const filteredModalUnits = useMemo(() => {
    if (unitBrandFilter === "Semua") return DAFTAR_PAKET;
    return DAFTAR_PAKET.filter(
      (item) => getUnitBrandVisual(item.konsol).brand === unitBrandFilter,
    );
  }, [unitBrandFilter]);

  const loadKatalogGame = async () => {
    setLoadingGame(true);
    setErrorGame(null);
    try {
      const data = await fetchKatalogGame();
      setGameList(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorGame(err.message);
      } else {
        setErrorGame("Gagal memuat katalog game dari server.");
      }
    } finally {
      setLoadingGame(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    const loadInitial = async () => {
      try {
        const data = await fetchKatalogGame();
        if (isActive) {
          setGameList(data);
          setErrorGame(null);
        }
      } catch (err: unknown) {
        if (isActive) {
          setErrorGame(
            err instanceof Error
              ? err.message
              : "Gagal memuat katalog game dari server.",
          );
        }
      } finally {
        if (isActive) {
          setLoadingGame(false);
        }
      }
    };

    void loadInitial();

    return () => {
      isActive = false;
    };
  }, []);

  const filteredGames = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return gameList;

    return gameList.filter((game) => {
      const haystack = [
        game.name,
        ...(game.genre ?? []),
        ...(game.developers ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [gameList, searchQuery]);

  const handleCekKetersediaan = () => {
    setHasilCek(null);
    setErrorCek(null);
    setCheckingStok(true);

    const durasi = parseInt(durasiHariInput, 10);
    const validDurasi = Number.isNaN(durasi) ? 0 : durasi;

    cekKetersediaanUnitPS(selectedUnit, validDurasi)
      .then((response: string) => {
        setHasilCek(response);
      })
      .catch((err: unknown) => {
        const errorText =
          typeof err === "string"
            ? err
            : err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat memeriksa unit.";
        setErrorCek(errorText);
      })
      .finally(() => {
        setCheckingStok(false);
      });
  };

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleCol}>
          <Text style={styles.badgeText}>EXTERNAL API</Text>
          <Text style={styles.sectionTitle}>Daftar Game Populer</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.refreshChip,
            pressed && styles.pressed,
          ]}
          onPress={loadKatalogGame}
          disabled={loadingGame}
          hitSlop={6}
        >
          <Ionicons name="refresh-outline" size={16} color="#0194F3" />
          <Text style={styles.refreshChipText}>Muat Ulang</Text>
        </Pressable>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari judul game, genre, atau developer..."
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

      {loadingGame && <Loading message="Memuat daftar game..." />}

      {errorGame && !loadingGame && (
        <ErrorMessage message={errorGame} onRetry={loadKatalogGame} />
      )}
    </View>
  );

  const renderEmpty = () => {
    if (loadingGame || errorGame) {
      return null;
    }

    return (
      <View style={styles.emptyCard}>
        <Ionicons name="game-controller-outline" size={32} color="#94A3B8" />
        <Text style={styles.emptyTitle}>Game tidak ditemukan</Text>
        <Text style={styles.emptySubtitle}>
          Tidak ada judul game yang cocok dengan pencarian &quot;{searchQuery}
          &quot;.
        </Text>
        {searchQuery.length > 0 && (
          <Pressable
            style={({ pressed }) => [
              styles.resetBtn,
              pressed && styles.pressedScale,
            ]}
            onPress={() => setSearchQuery("")}
          >
            <Text style={styles.resetBtnText}>Reset Pencarian</Text>
          </Pressable>
        )}
      </View>
    );
  };

  const renderFooter = () => (
    <View style={styles.stockCard}>
      <View style={styles.stockHeaderRow}>
        <View style={styles.stockIconBox}>
          <Ionicons name="cube-outline" size={20} color="#0194F3" />
        </View>
        <View style={styles.stockHeaderText}>
          <Text style={styles.badgeText}>CEK STOK UNIT</Text>
          <Text style={styles.stockTitle}>Cek Ketersediaan Unit</Text>
        </View>
      </View>

      <Text style={styles.stockDescription}>
        Periksa ketersediaan unit rental di gudang sebelum booking. Durasi sewa
        bebas minimal 1 hari.
      </Text>

      <Text style={styles.inputLabel}>Pilih Paket / Unit:</Text>
      <Pressable
        style={({ pressed }) => [
          styles.unitPickerButton,
          pressed && styles.pressed,
        ]}
        onPress={() => setShowUnitModal(true)}
      >
        <View style={styles.unitPickerLeft}>
          <MaterialCommunityIcons
            name={selectedVisual.icon}
            size={22}
            color={selectedVisual.color}
          />
          <Text style={styles.unitPickerText} numberOfLines={1}>
            {selectedUnit}
          </Text>
          {selectedPaketObj && (
            <View
              style={[
                styles.unitPickerBadge,
                { backgroundColor: selectedVisual.badgeBg },
              ]}
            >
              <Text
                style={[
                  styles.unitPickerBadgeText,
                  { color: selectedVisual.badgeText },
                ]}
              >
                {selectedPaketObj.konsol}
              </Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-down" size={18} color="#64748B" />
      </Pressable>

      <Text style={styles.inputLabel}>Durasi Sewa (Hari):</Text>
      <View style={styles.inputBox}>
        <Ionicons name="calendar-outline" size={18} color="#64748B" />
        <TextInput
          style={styles.textInput}
          keyboardType="number-pad"
          value={durasiHariInput}
          onChangeText={setDurasiHariInput}
          placeholder="Contoh: 3"
          placeholderTextColor="#94A3B8"
        />
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.checkButton,
          checkingStok && styles.disabledBtn,
          pressed && styles.pressedScale,
        ]}
        onPress={handleCekKetersediaan}
        disabled={checkingStok}
      >
        {checkingStok ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <Text style={styles.checkButtonText}>Memeriksa Gudang...</Text>
          </View>
        ) : (
          <View style={styles.loadingRow}>
            <Ionicons
              name="checkmark-done-outline"
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.checkButtonText}>Cek Ketersediaan Unit</Text>
          </View>
        )}
      </Pressable>

      {hasilCek && (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={18} color="#15803D" />
          <View style={styles.feedbackTextCol}>
            <Text style={styles.successTitle}>Unit Tersedia</Text>
            <Text style={styles.successText}>{hasilCek}</Text>
          </View>
        </View>
      )}

      {errorCek && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={18} color="#DC2626" />
          <View style={styles.feedbackTextCol}>
            <Text style={styles.errorTitle}>Pengecekan Gagal</Text>
            <Text style={styles.errorText}>{errorCek}</Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderGameCard = ({ item }: { item: PlayStationGame }) => (
    <View style={styles.gameCard}>
      <View style={styles.gameTopRow}>
        <View style={styles.gameIconBadge}>
          <Ionicons name="game-controller" size={18} color="#0194F3" />
        </View>
        <View style={styles.gameInfo}>
          <Text style={styles.gameName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.gameDev} numberOfLines={1}>
            {item.developers && item.developers.length > 0
              ? item.developers.join(", ")
              : "Developer tidak diketahui"}
          </Text>
        </View>
        <View style={styles.gameIdPill}>
          <Text style={styles.gameIdText}>#{item.id}</Text>
        </View>
      </View>

      <View style={styles.genreRow}>
        {item.genre && item.genre.length > 0 ? (
          item.genre.map((genreItem, index) => (
            <View key={`${item.id}-g-${index}`} style={styles.genrePill}>
              <Text style={styles.genrePillText}>{genreItem}</Text>
            </View>
          ))
        ) : (
          <View style={styles.genrePill}>
            <Text style={styles.genrePillText}>Umum</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <FlatList
        data={loadingGame || errorGame ? [] : filteredGames}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderGameCard}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom + 32, 40) },
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
      />

      <Modal
        visible={showUnitModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUnitModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalBackdropOverlay}
            onPress={() => setShowUnitModal(false)}
          />
          <View
            style={[
              styles.modalSheet,
              { maxHeight: Math.round(windowHeight * 0.78) },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Pilih Unit Konsol</Text>
              <Pressable
                style={({ pressed }) => [
                  styles.modalCloseBtn,
                  pressed && styles.pressed,
                ]}
                onPress={() => setShowUnitModal(false)}
                hitSlop={8}
              >
                <Ionicons name="close" size={20} color="#475569" />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.modalFilterRow}
              style={styles.modalFilterScroll}
            >
              {BRAND_FILTER_TABS.map((brand) => {
                const isActive = unitBrandFilter === brand;
                return (
                  <Pressable
                    key={brand}
                    style={({ pressed }) => [
                      styles.modalFilterPill,
                      isActive && styles.modalFilterPillActive,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => setUnitBrandFilter(brand)}
                  >
                    <Text
                      style={[
                        styles.modalFilterText,
                        isActive && styles.modalFilterTextActive,
                      ]}
                    >
                      {brand}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              style={styles.modalListScroll}
              contentContainerStyle={{
                paddingBottom: Math.max(insets.bottom, 24) + 16,
              }}
              showsVerticalScrollIndicator={true}
              bounces={true}
              nestedScrollEnabled={true}
            >
              {filteredModalUnits.map((paket, index) => {
                const visual = getUnitBrandVisual(paket.konsol);
                const isSelected = selectedUnit === paket.namaPaket;
                return (
                  <Pressable
                    key={paket.id}
                    style={({ pressed }) => [
                      styles.modalUnitRow,
                      index < filteredModalUnits.length - 1 &&
                        styles.modalUnitRowBorder,
                      isSelected && styles.modalUnitRowSelected,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => {
                      setSelectedUnit(paket.namaPaket);
                      setHasilCek(null);
                      setErrorCek(null);
                      setShowUnitModal(false);
                    }}
                  >
                    <View
                      style={[
                        styles.modalUnitIconBox,
                        { backgroundColor: visual.badgeBg },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={visual.icon}
                        size={22}
                        color={visual.color}
                      />
                    </View>

                    <View style={styles.modalUnitInfo}>
                      <Text style={styles.modalUnitName} numberOfLines={1}>
                        {paket.namaPaket}
                      </Text>
                      <Text style={styles.modalUnitMeta}>
                        {paket.konsol} • {formatRupiah(paket.harga)} / hari
                      </Text>
                    </View>

                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color="#0194F3"
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  listContent: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerWrapper: {
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  sectionTitleCol: {
    flex: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0194F3",
    letterSpacing: 1,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0F172A",
  },
  refreshChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 999,
    paddingHorizontal: 12,
    minHeight: 40,
  },
  refreshChipText: {
    color: "#0194F3",
    fontSize: 12,
    fontWeight: "700",
  },
  searchBar: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    height: 46,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    paddingVertical: 0,
  },
  separator: {
    height: 10,
  },
  gameCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  gameTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 10,
  },
  gameIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 19,
  },
  gameDev: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  gameIdPill: {
    backgroundColor: "#F1F5F9",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  gameIdText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
  },
  genreRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  genrePill: {
    backgroundColor: "#EFF6FF",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  genrePillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0071DC",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 8,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 14,
  },
  resetBtn: {
    backgroundColor: "#0194F3",
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  stockCard: {
    marginTop: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  stockHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  stockIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  stockHeaderText: {
    flex: 1,
  },
  stockTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  stockDescription: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
  },
  unitPickerButton: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },
  unitPickerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  unitPickerText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    flexShrink: 1,
  },
  unitPickerBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  unitPickerBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdropOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0F172A80",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 16,
    overflow: "hidden",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 12,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  modalFilterScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },
  modalFilterRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 4,
  },
  modalFilterPill: {
    backgroundColor: "#F1F5F9",
    borderRadius: 999,
    paddingHorizontal: 14,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  modalFilterPillActive: {
    backgroundColor: "#0194F3",
  },
  modalFilterText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  modalFilterTextActive: {
    color: "#FFFFFF",
  },
  modalListScroll: {
    flexShrink: 1,
  },
  modalUnitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    minHeight: 58,
  },
  modalUnitRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  modalUnitRowSelected: {
    backgroundColor: "#EFF6FF",
  },
  modalUnitIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  modalUnitInfo: {
    flex: 1,
  },
  modalUnitName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  modalUnitMeta: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "600",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 46,
    marginBottom: 14,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 10,
  },
  checkButton: {
    backgroundColor: "#0194F3",
    borderRadius: 12,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  checkButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  successBox: {
    marginTop: 14,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  errorBox: {
    marginTop: 14,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  feedbackTextCol: {
    flex: 1,
  },
  successTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#065F46",
    marginBottom: 2,
  },
  successText: {
    fontSize: 12,
    color: "#047857",
    lineHeight: 18,
  },
  errorTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#991B1B",
    marginBottom: 2,
  },
  errorText: {
    fontSize: 12,
    color: "#B91C1C",
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.75,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

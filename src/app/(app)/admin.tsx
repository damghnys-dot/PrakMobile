import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

interface AdminOrder {
  id: string;
  penyewa: string;
  whatsapp: string;
  paket: string;
  konsol: string;
  durasi: string;
  totalHarga: number;
  status: string;
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("Semua");
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const adminName =
    user?.user_metadata?.callsign || user?.email?.split("@")[0] || "Admin";

  const fetchOrders = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Gagal memuat pesanan:", error.message);
        return;
      }

      const mapped: AdminOrder[] = (data || []).map((row: any) => {
        const rawStatus = String(row.status || "Menunggu Konfirmasi");
        const normalizedStatus =
          rawStatus.toLowerCase() === "aktif"
            ? "Menunggu Konfirmasi"
            : rawStatus.toLowerCase() === "selesai"
              ? "Selesai"
              : rawStatus;

        const paketNama = row.paket_nama || row.package_title || "Paket Rental PS";

        return {
          id: String(row.id),
          penyewa: row.customer_name || row.nama_penyewa || "Member TRIO",
          whatsapp: row.whatsapp || row.phone || "-",
          paket: paketNama,
          konsol: String(paketNama).toUpperCase().includes("PS5")
            ? "PS5"
            : String(paketNama).toUpperCase().includes("PS3")
              ? "PS3"
              : String(paketNama).toUpperCase().includes("NINTENDO") ||
                  String(paketNama).toUpperCase().includes("SWITCH")
                ? "Nintendo"
                : String(paketNama).toUpperCase().includes("XBOX") ||
                    String(paketNama).toUpperCase().includes("ALLY")
                  ? "Xbox"
                  : "PS4",
          durasi: `${row.durasi_hari || 1} Hari`,
          totalHarga: Number(row.total_harga ?? row.total_price ?? 0),
          status: normalizedStatus,
        };
      });

      setOrders(mapped);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
  };

  const handleUpdateStatus = async (id: string, nextStatus: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const { error } = await supabase
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", id);

    if (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Gagal Memperbarui", error.message);
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setOrders((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
    Alert.alert(
      "Status Diperbarui",
      `Pesanan berhasil diubah menjadi "${nextStatus}".`,
    );
  };

  const handleLogout = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await signOut();
    router.replace("/(auth)/login");
  };

  const totalPendapatan = orders
    .filter((o) => o.status !== "Menunggu Konfirmasi")
    .reduce((sum, o) => sum + o.totalHarga, 0);

  const menungguCount = orders.filter(
    (o) => o.status === "Menunggu Konfirmasi",
  ).length;
  const aktifCount = orders.filter((o) => o.status === "Sedang Disewa").length;

  const filteredOrders =
    filterStatus === "Semua"
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <View style={styles.navbar}>
        <View>
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>ADMIN PANEL</Text>
          </View>
          <Text style={styles.navTitle}>Halo, {adminName}</Text>
        </View>

        <View style={styles.navActions}>
          <TouchableOpacity
            style={styles.switchViewBtn}
            onPress={() => router.push("/(app)/(tabs)")}
          >
            <Text style={styles.switchViewText}>Tampilan User</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFFFFF"
          />
        }
      >
        <Text style={styles.sectionTitle}>Ringkasan Operasional</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderLeftColor: "#F59E0B" }]}>
            <Text style={styles.statValue}>{menungguCount}</Text>
            <Text style={styles.statLabel}>Perlu Konfirmasi</Text>
          </View>

          <View style={[styles.statCard, { borderLeftColor: "#3B82F6" }]}>
            <Text style={styles.statValue}>{aktifCount}</Text>
            <Text style={styles.statLabel}>Unit Disewa</Text>
          </View>

          <View style={[styles.statCard, { borderLeftColor: "#10B981" }]}>
            <Text style={styles.statValue}>
              Rp {(totalPendapatan / 1000).toFixed(0)}rb
            </Text>
            <Text style={styles.statLabel}>Pendapatan</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Kelola Pesanan Masuk</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
        >
          {["Semua", "Menunggu Konfirmasi", "Sedang Disewa", "Selesai"].map(
            (tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.filterChip,
                  filterStatus === tab && styles.filterChipActive,
                ]}
                onPress={async () => {
                  await Haptics.selectionAsync();
                  setFilterStatus(tab);
                }}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterStatus === tab && styles.filterChipTextActive,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </ScrollView>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#38BDF8"
            style={{ marginTop: 32 }}
          />
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Belum ada data pesanan pada kategori "{filterStatus}".
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>
                  #{order.id.slice(0, 8).toUpperCase()}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    order.status === "Menunggu Konfirmasi" && styles.bgWarning,
                    order.status === "Sedang Disewa" && styles.bgInfo,
                    order.status === "Selesai" && styles.bgSuccess,
                  ]}
                >
                  <Text style={styles.statusBadgeText}>{order.status}</Text>
                </View>
              </View>

              <Text style={styles.orderCustomer}>{order.penyewa}</Text>
              <Text style={styles.orderSub}>WA: {order.whatsapp}</Text>

              <View style={styles.orderDivider} />

              <View style={styles.orderMetaRow}>
                <Text style={styles.orderMetaLabel}>
                  Paket ({order.konsol})
                </Text>
                <Text style={styles.orderMetaValue}>{order.paket}</Text>
              </View>
              <View style={styles.orderMetaRow}>
                <Text style={styles.orderMetaLabel}>Durasi</Text>
                <Text style={styles.orderMetaValue}>{order.durasi}</Text>
              </View>
              <View style={styles.orderMetaRow}>
                <Text style={styles.orderMetaLabel}>Total</Text>
                <Text style={styles.orderPrice}>
                  Rp {order.totalHarga.toLocaleString("id-ID")}
                </Text>
              </View>

              {order.status === "Menunggu Konfirmasi" && (
                <TouchableOpacity
                  style={styles.approveBtn}
                  onPress={() => handleUpdateStatus(order.id, "Sedang Disewa")}
                >
                  <Text style={styles.actionBtnText}>
                    ✓ Konfirmasi & Serahkan Unit
                  </Text>
                </TouchableOpacity>
              )}

              {order.status === "Sedang Disewa" && (
                <TouchableOpacity
                  style={styles.completeBtn}
                  onPress={() => handleUpdateStatus(order.id, "Selesai")}
                >
                  <Text style={styles.actionBtnText}>
                    Unit Dikembalikan (Selesai)
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#1E293B",
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  adminBadge: {
    backgroundColor: "#DC2626",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  adminBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  navTitle: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "800",
  },
  navActions: {
    flexDirection: "row",
    gap: 8,
  },
  switchViewBtn: {
    backgroundColor: "#334155",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  switchViewText: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "700",
  },
  logoutBtn: {
    backgroundColor: "#7F1D1D",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: "#FECACA",
    fontSize: 12,
    fontWeight: "700",
  },
  content: {
    padding: 20,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
    marginTop: 6,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: "#334155",
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 4,
  },
  statLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "600",
  },
  filterRow: {
    marginBottom: 16,
  },
  filterChip: {
    backgroundColor: "#1E293B",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#334155",
  },
  filterChipActive: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },
  filterChipText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "700",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  emptyBox: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
  },
  emptyText: {
    color: "#94A3B8",
    fontSize: 13,
    textAlign: "center",
  },
  orderCard: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#334155",
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderId: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "800",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bgWarning: {
    backgroundColor: "#78350F",
  },
  bgInfo: {
    backgroundColor: "#1E3A8A",
  },
  bgSuccess: {
    backgroundColor: "#064E3B",
  },
  statusBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  orderCustomer: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "800",
  },
  orderSub: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 2,
  },
  orderDivider: {
    height: 1,
    backgroundColor: "#334155",
    marginVertical: 12,
  },
  orderMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  orderMetaLabel: {
    color: "#94A3B8",
    fontSize: 13,
  },
  orderMetaValue: {
    color: "#E2E8F0",
    fontSize: 13,
    fontWeight: "600",
  },
  orderPrice: {
    color: "#38BDF8",
    fontSize: 14,
    fontWeight: "800",
  },
  approveBtn: {
    marginTop: 12,
    backgroundColor: "#2563EB",
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },
  completeBtn: {
    marginTop: 12,
    backgroundColor: "#059669",
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },
  actionBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
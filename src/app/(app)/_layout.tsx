import { Stack } from "expo-router";
import { RentalProvider } from "../../context/RentalContext";

export default function AppLayout() {
  return (
    <RentalProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0194F3" },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: { fontWeight: "700" },
          headerBackTitle: "Kembali",
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="booking" options={{ title: "Form Pemesanan" }} />
        <Stack.Screen name="paket/[id]" options={{ title: "Detail Paket" }} />
        <Stack.Screen name="kamera" options={{ title: "Verifikasi Kamera" }} />
        <Stack.Screen
          name="dokumen"
          options={{ title: "Dokumen Persyaratan" }}
        />
        <Stack.Screen
          name="tentang"
          options={{ title: "Tentang TRIO PlayStation" }}
        />
        <Stack.Screen name="admin" options={{ title: "Dashboard Admin" }} />
        <Stack.Screen
          name="notifikasi"
          options={{
            title: "Pusat Notifikasi",
            headerStyle: { backgroundColor: "#0194F3" },
            headerTintColor: "#FFFFFF",
            headerTitleStyle: { fontWeight: "700" },
          }}
        />
        <Stack.Screen name="push-demo" options={{ title: "push demo" }} />
      </Stack>
    </RentalProvider>
  );
}

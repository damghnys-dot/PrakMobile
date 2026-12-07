import { Stack } from "expo-router";
import { RentalProvider } from "../../context/RentalContext";

export default function AppLayout() {
  return (
    <RentalProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "TRIO PlayStation", headerShown: false }}
        />
        <Stack.Screen
          name="admin"
          options={{ title: "Admin Dashboard", headerShown: false }}
        />
        <Stack.Screen
          name="paket/[id]"
          options={{
            title: "Detail Paket Rental",
            headerStyle: { backgroundColor: "#0071DC" },
            headerTintColor: "#FFFFFF",
            headerTitleStyle: { fontWeight: "bold" },
          }}
        />
        <Stack.Screen
          name="katalog"
          options={{
            title: "Katalog Game PS",
            headerStyle: { backgroundColor: "#0071DC" },
            headerTintColor: "#FFFFFF",
            headerTitleStyle: { fontWeight: "bold" },
          }}
        />
        <Stack.Screen
          name="pesanan"
          options={{
            title: "Pesanan Saya",
            headerStyle: { backgroundColor: "#0071DC" },
            headerTintColor: "#FFFFFF",
            headerTitleStyle: { fontWeight: "700" },
          }}
        />
      </Stack>
    </RentalProvider>
  );
}
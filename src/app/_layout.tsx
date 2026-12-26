import * as Notifications from "expo-notifications";
import { Href, Slot, useRouter, useSegments } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppSplashScreen } from "../components/AppSplashScreen";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { registerForPushNotificationsAsync } from "../services/notificationService";

const VALID_NOTIFICATION_ROUTES = new Set<string>([
  "/(app)/(tabs)",
  "/(app)/(tabs)/katalog",
  "/(app)/(tabs)/pesanan",
  "/(app)/(tabs)/akun",
  "/(app)/booking",
  "/(app)/notifikasi",
  "/(app)/tentang",
  "/(app)/kamera",
  "/(app)/dokumen",
]);

const PAKET_DETAIL_ROUTE_REGEX = /^\/\(app\)\/paket\/\d+$/;

function resolveNotificationScreen(
  data: Record<string, unknown> | undefined,
): string {
  const rawScreen = data?.screen;
  if (typeof rawScreen !== "string") {
    return "/(app)/(tabs)";
  }

  const screen = rawScreen.trim();
  if (!screen.startsWith("/")) {
    return "/(app)/(tabs)";
  }

  if (
    VALID_NOTIFICATION_ROUTES.has(screen) ||
    PAKET_DETAIL_ROUTE_REGEX.test(screen)
  ) {
    return screen;
  }

  return "/(app)/(tabs)";
}

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [pendingNotificationRoute, setPendingNotificationRoute] = useState<
    string | null
  >(null);
  const handledNotificationIdRef = useRef<string | null>(null);
  const authSnapshotRef = useRef<{
    isLoading: boolean;
    hasUser: boolean;
    inAuthGroup: boolean;
  }>({
    isLoading,
    hasUser: user !== null,
    inAuthGroup: segments[0] === "(auth)",
  });

  useEffect(() => {
    authSnapshotRef.current = {
      isLoading,
      hasUser: user !== null,
      inAuthGroup: segments[0] === "(auth)",
    };
  }, [isLoading, user, segments]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";

    if (user === null && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user !== null && inAuthGroup) {
      router.replace("/(app)/(tabs)");
    }
  }, [user, isLoading, segments, router]);

  const processNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse | null) => {
      if (!response) {
        return;
      }

      const notificationId = response.notification.request.identifier;
      if (
        notificationId &&
        handledNotificationIdRef.current === notificationId
      ) {
        return;
      }
      handledNotificationIdRef.current = notificationId || null;

      const rawData = response.notification.request.content.data;
      const targetRoute = resolveNotificationScreen(
        rawData as Record<string, unknown> | undefined,
      );

      const {
        isLoading: loadingNow,
        hasUser,
        inAuthGroup,
      } = authSnapshotRef.current;

      if (!loadingNow && hasUser && !inAuthGroup) {
        router.push(targetRoute as Href);
      } else {
        setPendingNotificationRoute(targetRoute);
      }
    },
    [router],
  );

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    let isMounted = true;

    const receivedSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        if (!isMounted) {
          return;
        }
        const title = notification.request.content.title ?? "";
        if (title) {
          console.log("[Notifikasi Foreground]", title);
        }
      },
    );

    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        if (!isMounted) {
          return;
        }
        processNotificationResponse(response);
      },
    );

    const checkColdStartNotification = async () => {
      try {
        const lastResponse =
          await Notifications.getLastNotificationResponseAsync();
        if (isMounted && lastResponse) {
          processNotificationResponse(lastResponse);
        }
      } catch {
        // Abaikan error pemeriksaan notifikasi cold-start
      }
    };

    void checkColdStartNotification();

    return () => {
      isMounted = false;
      receivedSub.remove();
      responseSub.remove();
    };
  }, [processNotificationResponse]);

  useEffect(() => {
    if (isLoading || user === null || !pendingNotificationRoute) {
      return;
    }

    if (segments[0] === "(auth)") {
      return;
    }

    const targetRoute = pendingNotificationRoute;
    const timer = setTimeout(() => {
      setPendingNotificationRoute(null);
      router.push(targetRoute as Href);
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [isLoading, user, segments, pendingNotificationRoute, router]);

  useEffect(() => {
    if (Platform.OS === "web" || isLoading || user === null) {
      return;
    }

    const syncPushTokenInBackground = async () => {
      try {
        await registerForPushNotificationsAsync();
      } catch {
        // Abaikan error registrasi token di latar belakang
      }
    };

    void syncPushTokenInBackground();
  }, [isLoading, user]);

  return (
    <View style={styles.rootContainer}>
      {isLoading ? (
        <View
          style={[
            styles.loadingContainer,
            showSplash && styles.loadingContainerDark,
          ]}
        >
          {!showSplash && <ActivityIndicator size="large" color="#0194F3" />}
        </View>
      ) : (
        <Slot />
      )}

      {showSplash && (
        <AppSplashScreen
          isAppReady={!isLoading}
          onFinish={() => setShowSplash(false)}
        />
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: "#071120",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4F6F9",
  },
  loadingContainerDark: {
    backgroundColor: "#071120",
  },
});

import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function KameraScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  const handleToggleFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const handleTakePicture = async () => {
    if (isCapturing || !cameraRef.current) return;
    setIsCapturing(true);
    setCameraError(null);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        setPhotoUri(photo.uri);
      } else {
        setCameraError("Gagal mengambil gambar. Silakan coba lagi.");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memotret gambar.";
      setCameraError(msg);
    } finally {
      setIsCapturing(false);
    }
  };

  if (Platform.OS === "web") {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="light-content" />
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Kamera Tidak Tersedia di Web</Text>
          <Text style={styles.infoText}>
            Fitur kamera native hanya tersedia di perangkat Android atau iOS
            melalui Expo Go.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="light-content" />
        <View style={styles.infoCard}>
          <ActivityIndicator size="large" color="#0071DC" />
          <Text style={styles.loadingText}>Memeriksa izin kamera...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="light-content" />
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Izin Kamera Diperlukan</Text>
          <Text style={styles.infoText}>
            Aplikasi TRIO PlayStation membutuhkan akses kamera untuk mengambil
            foto verifikasi jaminan penyewaan.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={requestPermission}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>Izinkan Kamera</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (photoUri !== null) {
    return (
      <SafeAreaView style={styles.previewScreen}>
        <StatusBar barStyle="light-content" />
        <View style={styles.previewCard}>
          <Text style={styles.previewBadge}>HASIL VERIFIKASI</Text>
          <Text style={styles.previewTitle}>Preview Foto Jaminan</Text>
          <Image
            source={{ uri: photoUri }}
            style={styles.previewImage}
            resizeMode="cover"
          />
          <View style={styles.previewActionRow}>
            <TouchableOpacity
              style={styles.outlineBlueButton}
              onPress={() => {
                setCameraError(null);
                setPhotoUri(null);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.outlineBlueButtonText}>Foto Ulang</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => router.back()}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Selesai</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <StatusBar barStyle="light-content" />
      <CameraView ref={cameraRef} style={styles.cameraView} facing={facing} />

      <View style={styles.topOverlay}>
        <Text style={styles.topOverlayText}>
          Arahkan Kamera ({facing === "back" ? "Belakang" : "Depan"})
        </Text>
      </View>

      {cameraError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{cameraError}</Text>
        </View>
      )}

      <View style={styles.controlsBar}>
        <TouchableOpacity
          style={styles.switchButton}
          onPress={handleToggleFacing}
          disabled={isCapturing}
          activeOpacity={0.85}
        >
          <Text style={styles.switchButtonText}>Ganti Kamera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.captureButton,
            isCapturing && styles.captureButtonDisabled,
          ]}
          onPress={handleTakePicture}
          disabled={isCapturing}
          activeOpacity={0.85}
        >
          {isCapturing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.captureButtonText}>Ambil Foto</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centerScreen: {
    flex: 1,
    backgroundColor: "#F4F6F9",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  infoCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
    textAlign: "center",
  },
  infoText: {
    fontSize: 13,
    color: "#475569",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 18,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  primaryButton: {
    width: "100%",
    backgroundColor: "#0071DC",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  previewScreen: {
    flex: 1,
    backgroundColor: "#F4F6F9",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  previewCard: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  previewBadge: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0071DC",
    letterSpacing: 1,
    marginBottom: 4,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 14,
  },
  previewImage: {
    width: "100%",
    height: 320,
    borderRadius: 12,
    backgroundColor: "#E2E8F0",
    marginBottom: 16,
  },
  previewActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  outlineBlueButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#0071DC",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineBlueButtonText: {
    color: "#0071DC",
    fontSize: 14,
    fontWeight: "800",
  },
  doneButton: {
    flex: 1,
    backgroundColor: "#0071DC",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000000",
    position: "relative",
  },
  cameraView: {
    flex: 1,
  },
  topOverlay: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  topOverlayText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  errorBanner: {
    position: "absolute",
    bottom: 96,
    left: 16,
    right: 16,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    padding: 10,
  },
  errorBannerText: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  controlsBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  switchButton: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  switchButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  captureButton: {
    flex: 1.3,
    backgroundColor: "#0071DC",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  captureButtonDisabled: {
    opacity: 0.7,
  },
  captureButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});

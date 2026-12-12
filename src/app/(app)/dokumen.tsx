import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function DokumenScreen() {
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);

  const handlePickDocument = async () => {
    setDocumentError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedDocument(result.assets[0]);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memilih dokumen persyaratan.";
      setDocumentError(msg);
    }
  };

  const handleClearDocument = () => {
    setSelectedDocument(null);
    setDocumentError(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.card}>
            <Text style={styles.cardBadge}>EXPO DOCUMENT PICKER</Text>
            <Text style={styles.cardTitle}>Dokumen Persyaratan Sewa</Text>
            <Text style={styles.cardSubtitle}>
              Pilih berkas persyaratan penyewaan (seperti PDF, surat keterangan,
              atau dokumen identitas) dari penyimpanan perangkat Anda.
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handlePickDocument}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Pilih Dokumen</Text>
            </TouchableOpacity>

            {documentError && (
              <Text style={styles.errorText}>{documentError}</Text>
            )}

            {selectedDocument && (
              <View style={styles.documentBox}>
                <View style={styles.documentHeader}>
                  <Text style={styles.documentHeaderTitle}>
                    Detail Dokumen Terpilih
                  </Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={handleClearDocument}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.deleteButtonText}>Hapus Dokumen</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Nama File</Text>
                  <Text style={styles.metaValue} numberOfLines={1}>
                    {selectedDocument.name}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Ukuran</Text>
                  <Text style={styles.metaValue}>
                    {selectedDocument.size !== undefined
                      ? `${selectedDocument.size} bytes`
                      : "Tidak diketahui"}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>MIME Type</Text>
                  <Text style={styles.metaValue} numberOfLines={1}>
                    {selectedDocument.mimeType ?? "Tidak diketahui"}
                  </Text>
                </View>

                <View style={styles.uriBlock}>
                  <Text style={styles.metaLabel}>URI</Text>
                  <Text
                    style={styles.uriText}
                    numberOfLines={2}
                    ellipsizeMode="middle"
                  >
                    {selectedDocument.uri}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    paddingBottom: 36,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 680,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#003087",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardBadge: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0071DC",
    letterSpacing: 1,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 19,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: "#0071DC",
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 10,
    lineHeight: 17,
  },
  documentBox: {
    marginTop: 16,
    backgroundColor: "#F4F6F9",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  documentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  documentHeaderTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#003087",
    flex: 1,
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: "#B91C1C",
    fontSize: 11,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
    gap: 8,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  metaValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
    maxWidth: "65%",
    textAlign: "right",
  },
  uriBlock: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  uriText: {
    marginTop: 3,
    fontSize: 11,
    color: "#334155",
    lineHeight: 16,
  },
});


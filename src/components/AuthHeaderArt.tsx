import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from "react-native-svg";

export interface AuthHeaderArtProps {
  variant: "hero" | "compact";
  onBack?: () => void;
}

export const AuthHeaderArt: React.FC<AuthHeaderArtProps> = ({
  variant,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const isHero = variant === "hero";
  const totalHeight = isHero
    ? Math.max(280, 248 + insets.top)
    : Math.max(180, 148 + insets.top);

  return (
    <View style={[styles.container, { height: totalHeight }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 260"
        preserveAspectRatio="none"
        style={styles.waveSvg}
      >
        <Path
          d="M0 0 H400 V192 C338 242 252 170 162 212 C96 244 38 228 0 198 Z"
          fill="#E0F2FE"
        />
        <Path
          d="M0 0 H400 V156 C332 204 268 128 178 168 C108 198 44 184 0 156 Z"
          fill="#38BDF8"
        />
        <Path
          d="M0 0 H400 V126 C322 174 236 106 142 150 C80 178 32 162 0 140 Z"
          fill="#0194F3"
        />
        <Path
          d="M172 0 H400 V110 C346 136 286 112 240 68 C210 38 192 14 172 0 Z"
          fill="#0F172A"
        />
      </Svg>

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 240"
        preserveAspectRatio="xMidYMid meet"
        style={styles.ornamentSvg}
      >
        <Circle
          cx={52}
          cy={186}
          r={7}
          stroke="#0194F3"
          strokeWidth={2.2}
          fill="none"
        />
        <Polygon
          points="306,162 315,178 297,178"
          stroke="#FF5E1F"
          strokeWidth={2.2}
          fill="none"
        />
        <G transform="rotate(14 82 148)">
          <Rect
            x={76}
            y={142}
            width={11}
            height={11}
            stroke="#1E3A8A"
            strokeWidth={2.2}
            fill="none"
          />
        </G>
        <G>
          <Line
            x1={276}
            y1={192}
            x2={288}
            y2={204}
            stroke="#0194F3"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Line
            x1={288}
            y1={192}
            x2={276}
            y2={204}
            stroke="#0194F3"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </G>
        <G>
          <Line
            x1={38}
            y1={76}
            x2={48}
            y2={86}
            stroke="#E0F2FE"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Line
            x1={48}
            y1={76}
            x2={38}
            y2={86}
            stroke="#E0F2FE"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </G>
        <Circle
          cx={318}
          cy={64}
          r={6}
          stroke="#38BDF8"
          strokeWidth={2}
          fill="none"
        />
        <Polygon
          points="262,48 270,62 254,62"
          stroke="#FF5E1F"
          strokeWidth={2}
          fill="none"
        />

        <Circle cx={108} cy={198} r={4.5} fill="#FF5E1F" />
        <Circle cx={256} cy={176} r={4} fill="#FF5E1F" />
        <Circle cx={332} cy={196} r={5} fill="#38BDF8" />
        <Circle cx={28} cy={156} r={3.5} fill="#FF5E1F" />
        <Circle cx={136} cy={56} r={3.5} fill="#E0F2FE" />
        <Circle cx={292} cy={92} r={3.5} fill="#FF5E1F" />
      </Svg>

      {!isHero && onBack && (
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            { top: Math.max(insets.top + 10, 16) },
            pressed && styles.pressedScale,
          ]}
          onPress={onBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke halaman awal"
        >
          <Ionicons name="arrow-back" size={21} color="#0F172A" />
        </Pressable>
      )}

      {isHero ? (
        <View style={[styles.heroEmblemWrap, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroEmblemBadge}>
            <MaterialCommunityIcons
              name="sony-playstation"
              size={44}
              color="#FFFFFF"
            />
            <View style={styles.emblemAccentBar} />
            <Text style={styles.emblemBrandText}>TRIO</Text>
          </View>
        </View>
      ) : (
        <View
          style={[styles.compactEmblemWrap, { paddingTop: insets.top + 28 }]}
        >
          <View style={styles.compactEmblemBadge}>
            <MaterialCommunityIcons
              name="sony-playstation"
              size={30}
              color="#FFFFFF"
            />
          </View>
        </View>
      )}
    </View>
  );
};

export const AuthBottomWave: React.FC = () => {
  const insets = useSafeAreaInsets();
  const waveHeight = Math.max(168, 152 + insets.bottom);

  return (
    <View style={[styles.bottomContainer, { height: waveHeight }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        style={styles.waveSvg}
      >
        <Defs>
          <LinearGradient
            id="bottomWaveSoft"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor="#E0F2FE" />
            <Stop offset="100%" stopColor="#BAE6FD" />
          </LinearGradient>
          <LinearGradient
            id="bottomWaveMain"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor="#38BDF8" />
            <Stop offset="55%" stopColor="#0194F3" />
            <Stop offset="100%" stopColor="#0F172A" />
          </LinearGradient>
        </Defs>

        <Path
          d="M0 58 C96 14 202 82 302 34 C346 12 378 18 400 30 V180 H0 Z"
          fill="url(#bottomWaveSoft)"
        />
        <Path
          d="M0 88 C98 40 206 104 308 56 C350 36 378 42 400 52 V180 H0 Z"
          fill="url(#bottomWaveMain)"
        />
      </Svg>

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 160"
        preserveAspectRatio="xMidYMid meet"
        style={styles.ornamentSvg}
      >
        <Circle cx={52} cy={46} r={4.5} fill="#FF5E1F" />
        <Circle
          cx={304}
          cy={42}
          r={6}
          stroke="#BAE6FD"
          strokeWidth={2}
          fill="none"
        />
        <G>
          <Line
            x1={270}
            y1={76}
            x2={280}
            y2={86}
            stroke="#BAE6FD"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Line
            x1={280}
            y1={76}
            x2={270}
            y2={86}
            stroke="#BAE6FD"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </G>
        <Polygon
          points="86,84 93,96 79,96"
          stroke="#FFFFFF"
          strokeWidth={1.8}
          fill="none"
        />
        <Circle cx={324} cy={92} r={3.5} fill="#FF5E1F" />
      </Svg>

      <View
        style={[
          styles.bottomFooterRow,
          { paddingBottom: Math.max(insets.bottom + 14, 22) },
        ]}
      >
        <Ionicons name="shield-checkmark-outline" size={16} color="#FFFFFF" />
        <Text style={styles.bottomFooterText}>
          Sesi Terenkripsi • Layanan Rental Area Malang
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    position: "relative",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  waveSvg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  ornamentSvg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backButton: {
    position: "absolute",
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 10,
  },
  heroEmblemWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroEmblemBadge: {
    width: 108,
    height: 108,
    borderRadius: 26,
    backgroundColor: "#0F172A",
    borderWidth: 2.5,
    borderColor: "#FF5E1F",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  emblemAccentBar: {
    width: 30,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#FF5E1F",
    marginTop: 4,
    marginBottom: 4,
  },
  emblemBrandText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 2.4,
  },
  compactEmblemWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  compactEmblemBadge: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: "#0F172A",
    borderWidth: 2,
    borderColor: "#FF5E1F",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  pressedScale: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  bottomContainer: {
    width: "100%",
    position: "relative",
    backgroundColor: "#FFFFFF",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bottomFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 24,
    zIndex: 2,
  },
  bottomFooterText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

export default AuthHeaderArt;

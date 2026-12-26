import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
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

export type AuthHeaderMode = "welcome" | "login" | "register";

export interface AuthHeaderArtProps {
  mode: AuthHeaderMode;
  onBack?: () => void;
}

const CONSOLES_IMAGE = require("../../assets/images/logo-consoles.png");

export const AuthHeaderArt: React.FC<AuthHeaderArtProps> = ({
  mode,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const headerHeight =
    mode === "welcome"
      ? Math.min(Math.max(Math.round(windowHeight * 0.55), 375), 480)
      : mode === "login"
        ? 250 + insets.top
        : 205 + insets.top;

  const gradientId = `authBlueGrad_${mode}`;

  return (
    <View style={[styles.container, { height: headerHeight }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        style={styles.fillLayer}
      >
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#0194F3" />
            <Stop offset="100%" stopColor="#0267C1" />
          </LinearGradient>
        </Defs>
        <Rect
          x="0"
          y="0"
          width="400"
          height="400"
          fill={`url(#${gradientId})`}
        />
        {mode === "welcome" ? (
          <Path
            d="M44 220 C48 118 134 78 214 96 C296 114 368 158 358 258 C348 342 272 372 192 364 C104 356 40 318 44 220 Z"
            fill="#38BDF8"
            opacity={0.25}
          />
        ) : (
          <Path
            d="M210 38 C288 8 392 48 400 162 V400 H176 C158 310 144 64 210 38 Z"
            fill="#38BDF8"
            opacity={0.25}
          />
        )}
      </Svg>

      {mode === "welcome" && (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 390 380"
          preserveAspectRatio="xMidYMid meet"
          style={styles.fillLayer}
        >
          <Polygon
            points="58,64 67,80 49,80"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <Circle
            cx={334}
            cy={74}
            r={9}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <G transform="rotate(14 44 186)" opacity={0.28}>
            <Rect
              x={36}
              y={178}
              width={15}
              height={15}
              rx={2}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              fill="none"
            />
          </G>
          <G opacity={0.28}>
            <Line
              x1={332}
              y1={182}
              x2={346}
              y2={196}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Line
              x1={346}
              y1={182}
              x2={332}
              y2={196}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
          <Circle
            cx={126}
            cy={52}
            r={5}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <Polygon
            points="272,46 279,58 265,58"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <G opacity={0.28}>
            <Line
              x1={34}
              y1={284}
              x2={45}
              y2={295}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Line
              x1={45}
              y1={284}
              x2={34}
              y2={295}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
          <G transform="rotate(-12 346 286)" opacity={0.28}>
            <Rect
              x={340}
              y={280}
              width={12}
              height={12}
              rx={2}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              fill="none"
            />
          </G>
        </Svg>
      )}

      {mode === "login" && (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 390 250"
          preserveAspectRatio="xMidYMid meet"
          style={styles.fillLayer}
        >
          <Polygon
            points="178,46 186,60 170,60"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <Circle
            cx={254}
            cy={44}
            r={8}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <G transform="rotate(12 332 52)" opacity={0.28}>
            <Rect
              x={325}
              y={45}
              width={14}
              height={14}
              rx={2}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              fill="none"
            />
          </G>
          <G opacity={0.28}>
            <Line
              x1={194}
              y1={108}
              x2={205}
              y2={119}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Line
              x1={205}
              y1={108}
              x2={194}
              y2={119}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
          <Circle
            cx={160}
            cy={186}
            r={6}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
        </Svg>
      )}

      {mode === "register" && (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 390 210"
          preserveAspectRatio="xMidYMid meet"
          style={styles.fillLayer}
        >
          <Polygon
            points="278,52 292,76 264,76"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.3}
            fill="none"
          />
          <Circle
            cx={342}
            cy={66}
            r={13}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.3}
            fill="none"
          />
          <G opacity={0.3}>
            <Line
              x1={266}
              y1={116}
              x2={288}
              y2={138}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Line
              x1={288}
              y1={116}
              x2={266}
              y2={138}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
          <G transform="rotate(14 338 128)" opacity={0.3}>
            <Rect
              x={326}
              y={116}
              width={24}
              height={24}
              rx={3}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              fill="none"
            />
          </G>
          <Circle
            cx={224}
            cy={44}
            r={6}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <Polygon
            points="230,152 238,166 222,166"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
        </Svg>
      )}

      {mode !== "welcome" && onBack && (
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            { top: Math.max(insets.top + 6, 12) },
            pressed && styles.pressed,
          ]}
          onPress={onBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
        >
          <Ionicons name="chevron-back" size={26} color="#FFFFFF" />
        </Pressable>
      )}

      {mode === "welcome" && (
        <View
          style={[
            styles.welcomeImageWrap,
            { paddingTop: Math.max(insets.top + 20, 28) },
          ]}
        >
          <Image
            source={CONSOLES_IMAGE}
            style={styles.welcomeImage}
            resizeMode="contain"
            accessibilityLabel="Ilustrasi konsol PS5, Xbox, Nintendo Switch, dan stik controller"
          />
        </View>
      )}

      {mode === "login" && (
        <>
          <View
            style={[
              styles.loginTitleWrap,
              { paddingTop: Math.max(insets.top + 54, 62) },
            ]}
          >
            <Text style={styles.loginTitle}>
              {"Masuk &\nMulai Main\nHari Ini."}
            </Text>
          </View>
          <Image
            source={CONSOLES_IMAGE}
            style={styles.loginPeekImage}
            resizeMode="contain"
            accessibilityElementsHidden
          />
        </>
      )}

      {mode === "register" && (
        <View
          style={[
            styles.registerTitleWrap,
            { paddingTop: Math.max(insets.top + 52, 58) },
          ]}
        >
          <Text style={styles.registerTitle}>
            {"Buat Akun &\nSewa Konsol\nImpianmu"}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    position: "relative",
    backgroundColor: "#0194F3",
    overflow: "hidden",
  },
  fillLayer: {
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
    alignItems: "flex-start",
    justifyContent: "center",
    zIndex: 10,
  },
  pressed: {
    opacity: 0.72,
  },
  welcomeImageWrap: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  welcomeImage: {
    width: "84%",
    maxWidth: 310,
    height: 240,
  },
  loginTitleWrap: {
    paddingLeft: 24,
    paddingRight: 165,
    paddingBottom: 32,
    justifyContent: "center",
    zIndex: 2,
  },
  loginTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 33,
    letterSpacing: -0.2,
  },
  loginPeekImage: {
    position: "absolute",
    right: -24,
    bottom: -18,
    width: 205,
    height: 170,
    zIndex: 1,
  },
  registerTitleWrap: {
    paddingLeft: 24,
    paddingRight: 150,
    paddingBottom: 32,
    justifyContent: "center",
    zIndex: 2,
  },
  registerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 31,
    letterSpacing: -0.2,
  },
});

export default AuthHeaderArt;

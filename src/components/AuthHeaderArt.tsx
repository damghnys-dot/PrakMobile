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

const LOGO_CONSOLES = require("../../assets/images/logo-consoles.png");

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
        : 215 + insets.top;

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
          <LinearGradient id="authBlueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#0194F3" />
            <Stop offset="100%" stopColor="#0267C1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="400" fill="url(#authBlueGrad)" />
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
            points="178,42 186,56 170,56"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <Circle
            cx={254}
            cy={38}
            r={8}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
          <G transform="rotate(12 332 46)" opacity={0.28}>
            <Rect
              x={325}
              y={39}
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
              y1={100}
              x2={205}
              y2={111}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Line
              x1={205}
              y1={100}
              x2={194}
              y2={111}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
          <Circle
            cx={162}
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
          viewBox="0 0 390 215"
          preserveAspectRatio="xMidYMid meet"
          style={styles.fillLayer}
        >
          <Polygon
            points="214,34 222,48 206,48"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.3}
            fill="none"
          />
          <Circle
            cx={276}
            cy={34}
            r={8}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.3}
            fill="none"
          />
          <G transform="rotate(14 344 40)" opacity={0.3}>
            <Rect
              x={337}
              y={33}
              width={14}
              height={14}
              rx={2}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              fill="none"
            />
          </G>
          <G opacity={0.3}>
            <Line
              x1={188}
              y1={86}
              x2={199}
              y2={97}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Line
              x1={199}
              y1={86}
              x2={188}
              y2={97}
              stroke="#FFFFFF"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
          <Circle
            cx={182}
            cy={158}
            r={5.5}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            opacity={0.28}
            fill="none"
          />
        </Svg>
      )}

      <View
        pointerEvents="none"
        style={[
          styles.logoLayer,
          mode === "welcome"
            ? styles.logoLayerWelcome
            : mode === "login"
              ? styles.logoLayerLogin
              : styles.logoLayerRegister,
        ]}
      >
        <Image
          source={LOGO_CONSOLES}
          fadeDuration={0}
          resizeMode="contain"
          style={
            mode === "welcome"
              ? styles.welcomeImage
              : mode === "login"
                ? styles.loginPeekImage
                : styles.registerPeekImage
          }
          accessibilityLabel="Ilustrasi konsol PS5, Xbox, Nintendo Switch, dan stik controller"
        />
      </View>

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

      {mode === "login" && (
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
      )}

      {mode === "register" && (
        <View
          style={[
            styles.registerTitleWrap,
            { paddingTop: Math.max(insets.top + 50, 56) },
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
  logoLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
    zIndex: 1,
  },
  logoLayerWelcome: {
    alignItems: "center",
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  logoLayerLogin: {
    alignItems: "flex-end",
    paddingBottom: 10,
    paddingHorizontal: 0,
  },
  logoLayerRegister: {
    alignItems: "flex-end",
    paddingBottom: 8,
    paddingHorizontal: 0,
  },
  welcomeImage: {
    width: "84%",
    maxWidth: 310,
    height: 240,
    marginRight: 0,
  },
  loginPeekImage: {
    width: 195,
    maxWidth: 195,
    height: 165,
    marginRight: -12,
  },
  registerPeekImage: {
    width: 180,
    maxWidth: 180,
    height: 150,
    marginRight: -12,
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
  loginTitleWrap: {
    paddingLeft: 24,
    paddingRight: 185,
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
  registerTitleWrap: {
    paddingLeft: 24,
    paddingRight: 175,
    paddingBottom: 30,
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

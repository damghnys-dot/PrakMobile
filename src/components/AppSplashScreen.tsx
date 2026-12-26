import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export interface AppSplashScreenProps {
  isAppReady: boolean;
  onFinish: () => void;
}

const SPLASH_TV_PS5 = require("../../assets/images/splash-tv-ps5.png");

const IMAGE_WIDTH = 1024;
const IMAGE_HEIGHT = 741;
const IMAGE_ASPECT_RATIO = IMAGE_WIDTH / IMAGE_HEIGHT;

const PROGRESS_TRACK_WIDTH = 220;
const USE_NATIVE_DRIVER = Platform.OS !== "web";

// TV inner screen glass polygon in local 673x419 coords (offset 61, 165 on 1024x741)
// Carves around the DualSense controller silhouette at bottom-right so the controller stays in front
const TV_SCREEN_PATH =
  "M 0 0 H 673 V 373 L 654 374 L 638 372 L 606 370 L 566 371 L 542 374 L 534 377 L 518 373 L 510 369 L 494 373 L 478 388 L 467 419 H 0 Z";

export const AppSplashScreen: React.FC<AppSplashScreenProps> = ({
  isAppReady,
  onFinish,
}) => {
  const [isAnimationDone, setIsAnimationDone] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  const hasStartedExitRef = useRef<boolean>(false);
  const onFinishRef = useRef<() => void>(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const [containerOpacity] = useState(() => new Animated.Value(1));
  const [containerScale] = useState(() => new Animated.Value(1));

  const [sceneOpacity] = useState(() => new Animated.Value(0));
  const [sceneScale] = useState(() => new Animated.Value(0.94));

  const [ps5LedOpacity] = useState(() => new Animated.Value(0));

  const [tvScreenOpacity] = useState(() => new Animated.Value(0));
  const [tvScreenScaleY] = useState(() => new Animated.Value(0.03));
  const [tvFlashOpacity] = useState(() => new Animated.Value(0));
  const [tvAmbientGlowOpacity] = useState(() => new Animated.Value(0));

  const [psLogoOpacity] = useState(() => new Animated.Value(0));
  const [psLogoScale] = useState(() => new Animated.Value(0.82));

  const [progressAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const timeline = Animated.parallel([
      // Progress bar fills smoothly across the ~2.2s sequence
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2150,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),

      // Phase 1: Entrance with TV dark & PS5 LED dim (0ms - 350ms)
      Animated.parallel([
        Animated.timing(sceneOpacity, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(sceneScale, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),

      // Phase 2: PS5 electric blue LED strips ignite (350ms - 850ms)
      Animated.sequence([
        Animated.delay(350),
        Animated.timing(ps5LedOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),

      // Phase 3: TV turns on with horizontal flash -> PlayStation blue screen -> PS boot logo (750ms - 1650ms)
      Animated.sequence([
        Animated.delay(750),
        Animated.parallel([
          Animated.timing(tvScreenOpacity, {
            toValue: 1,
            duration: 120,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(tvScreenScaleY, {
            toValue: 1,
            duration: 340,
            easing: Easing.out(Easing.exp),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.sequence([
            Animated.timing(tvFlashOpacity, {
              toValue: 1,
              duration: 90,
              easing: Easing.out(Easing.quad),
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
            Animated.timing(tvFlashOpacity, {
              toValue: 0,
              duration: 280,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
          ]),
          Animated.timing(tvAmbientGlowOpacity, {
            toValue: 1,
            duration: 420,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.sequence([
            Animated.delay(240),
            Animated.parallel([
              Animated.timing(psLogoOpacity, {
                toValue: 1,
                duration: 460,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: USE_NATIVE_DRIVER,
              }),
              Animated.timing(psLogoScale, {
                toValue: 1,
                duration: 520,
                easing: Easing.out(Easing.back(1.1)),
                useNativeDriver: USE_NATIVE_DRIVER,
              }),
            ]),
          ]),
        ]),
        // Brief hold after boot logo settles so progress reaches 100%
        Animated.delay(580),
      ]),
    ]);

    timeline.start(({ finished }) => {
      if (finished) {
        setIsAnimationDone(true);
      }
    });

    return () => {
      timeline.stop();
    };
  }, [
    progressAnim,
    ps5LedOpacity,
    psLogoOpacity,
    psLogoScale,
    sceneOpacity,
    sceneScale,
    tvAmbientGlowOpacity,
    tvFlashOpacity,
    tvScreenOpacity,
    tvScreenScaleY,
  ]);

  useEffect(() => {
    if (!isAnimationDone || !isAppReady || hasStartedExitRef.current) {
      return;
    }

    hasStartedExitRef.current = true;

    const exitTimer = setTimeout(() => {
      setIsExiting(true);

      Animated.parallel([
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 320,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(containerScale, {
          toValue: 1.06,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => {
        onFinishRef.current();
      });
    }, 0);

    return () => {
      clearTimeout(exitTimer);
    };
  }, [isAnimationDone, isAppReady, containerOpacity, containerScale]);

  const progressTranslateX = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-PROGRESS_TRACK_WIDTH, 0],
  });

  return (
    <Animated.View
      pointerEvents={isExiting ? "none" : "auto"}
      style={[
        styles.overlayRoot,
        {
          opacity: containerOpacity,
          transform: [{ scale: containerScale }],
        },
      ]}
    >
      <StatusBar style="light" />

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 800"
        preserveAspectRatio="none"
        style={styles.fillLayer}
      >
        <Defs>
          <LinearGradient id="splashBgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#0B192C" />
            <Stop offset="55%" stopColor="#091526" />
            <Stop offset="100%" stopColor="#071120" />
          </LinearGradient>
          <RadialGradient id="splashCenterAura" cx="50%" cy="46%" r="52%">
            <Stop offset="0%" stopColor="#0194F3" stopOpacity={0.18} />
            <Stop offset="60%" stopColor="#003791" stopOpacity={0.07} />
            <Stop offset="100%" stopColor="#071120" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="800" fill="url(#splashBgGrad)" />
        <Rect
          x="0"
          y="0"
          width="400"
          height="800"
          fill="url(#splashCenterAura)"
        />
      </Svg>

      <Animated.View
        style={[
          styles.centerContent,
          {
            opacity: sceneOpacity,
            transform: [{ scale: sceneScale }],
          },
        ]}
      >
        <View style={styles.illustrationBox}>
          {/* Ambient blue backlight behind TV bezel when TV powers on */}
          <Animated.View
            pointerEvents="none"
            style={[styles.fillLayer, { opacity: tvAmbientGlowOpacity }]}
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 1024 741"
              preserveAspectRatio="none"
              style={styles.fillLayer}
            >
              <Defs>
                <RadialGradient id="tvBackGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor="#38BDF8" stopOpacity={0.55} />
                  <Stop offset="50%" stopColor="#0194F3" stopOpacity={0.24} />
                  <Stop offset="95%" stopColor="#071120" stopOpacity={0} />
                  <Stop offset="100%" stopColor="#071120" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Ellipse
                cx={398}
                cy={374}
                rx={390}
                ry={265}
                fill="url(#tvBackGlow)"
              />
            </Svg>
          </Animated.View>

          {/* Soft blue aura behind PS5 body when PS5 LEDs power on */}
          <Animated.View
            pointerEvents="none"
            style={[styles.fillLayer, { opacity: ps5LedOpacity }]}
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 1024 741"
              preserveAspectRatio="none"
              style={styles.fillLayer}
            >
              <Defs>
                <RadialGradient id="ps5BackGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor="#38BDF8" stopOpacity={0.62} />
                  <Stop offset="50%" stopColor="#0194F3" stopOpacity={0.24} />
                  <Stop offset="95%" stopColor="#071120" stopOpacity={0} />
                  <Stop offset="100%" stopColor="#071120" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Ellipse
                cx={860}
                cy={255}
                rx={155}
                ry={225}
                fill="url(#ps5BackGlow)"
              />
            </Svg>
          </Animated.View>

          {/* Main static TV + PS5 + DualSense artwork */}
          <Image
            source={SPLASH_TV_PS5}
            style={styles.artworkImage}
            resizeMode="contain"
            fadeDuration={0}
            accessibilityLabel="Ilustrasi TV, PS5, dan stik DualSense TRIO PlayStation"
          />

          {/* Phase 2: Glowing PS5 vertical LED light strips along inner vents */}
          <Animated.View
            pointerEvents="none"
            style={[styles.fillLayer, { opacity: ps5LedOpacity }]}
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 1024 741"
              preserveAspectRatio="none"
              style={styles.fillLayer}
            >
              {/* Left LED glow outer, mid, bright core */}
              <Path
                d="M 815 62 C 818 128 823 218 829 306"
                stroke="#0194F3"
                strokeWidth={16}
                strokeLinecap="round"
                opacity={0.38}
                fill="none"
              />
              <Path
                d="M 815 62 C 818 128 823 218 829 306"
                stroke="#0194F3"
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.85}
                fill="none"
              />
              <Path
                d="M 815 62 C 818 128 823 218 829 306"
                stroke="#38BDF8"
                strokeWidth={3.5}
                strokeLinecap="round"
                fill="none"
              />

              {/* Right LED glow outer, mid, bright core */}
              <Path
                d="M 906 62 C 902 128 897 218 891 305"
                stroke="#0194F3"
                strokeWidth={16}
                strokeLinecap="round"
                opacity={0.38}
                fill="none"
              />
              <Path
                d="M 906 62 C 902 128 897 218 891 305"
                stroke="#0194F3"
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.85}
                fill="none"
              />
              <Path
                d="M 906 62 C 902 128 897 218 891 305"
                stroke="#38BDF8"
                strokeWidth={3.5}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </Animated.View>

          {/* Phase 3: Lit TV screen area (left 5.96%, top 22.27%, width 65.72%, height 56.55%) */}
          <View pointerEvents="none" style={styles.tvScreenBounds}>
            <Animated.View
              style={[
                styles.tvScreenAnimated,
                {
                  opacity: tvScreenOpacity,
                  transform: [{ scaleY: tvScreenScaleY }],
                },
              ]}
            >
              <Svg
                width="100%"
                height="100%"
                viewBox="0 0 673 419"
                preserveAspectRatio="none"
                style={styles.fillLayer}
              >
                <Defs>
                  <LinearGradient
                    id="tvPsBlueGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <Stop offset="0%" stopColor="#003791" />
                    <Stop offset="55%" stopColor="#0066CC" />
                    <Stop offset="100%" stopColor="#0194F3" />
                  </LinearGradient>
                  <RadialGradient
                    id="tvScreenHighlight"
                    cx="50%"
                    cy="46%"
                    r="56%"
                  >
                    <Stop offset="0%" stopColor="#38BDF8" stopOpacity={0.42} />
                    <Stop offset="65%" stopColor="#0194F3" stopOpacity={0.12} />
                    <Stop offset="100%" stopColor="#003791" stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Path d={TV_SCREEN_PATH} fill="url(#tvPsBlueGrad)" />
                <Path d={TV_SCREEN_PATH} fill="url(#tvScreenHighlight)" />
              </Svg>
            </Animated.View>

            {/* Horizontal white-blue power-on flash line in center of TV */}
            <Animated.View
              style={[
                styles.tvFlashBeamWrap,
                {
                  opacity: tvFlashOpacity,
                  transform: [{ scaleY: tvScreenScaleY }],
                },
              ]}
            >
              <View style={styles.tvFlashGlow} />
              <View style={styles.tvFlashCore} />
            </Animated.View>

            {/* Iconic PlayStation boot logo centered inside lit TV screen */}
            <Animated.View
              style={[
                styles.psLogoWrap,
                {
                  opacity: psLogoOpacity,
                  transform: [{ scale: psLogoScale }],
                },
              ]}
            >
              <MaterialCommunityIcons
                name="sony-playstation"
                size={54}
                color="#FFFFFF"
              />
            </Animated.View>
          </View>
        </View>

        <View style={styles.footerBlock}>
          <Text style={styles.brandTitle}>TRIO PLAYSTATION</Text>
          <Text style={styles.loadingSubtitle}>Menyiapkan konsol...</Text>

          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                { transform: [{ translateX: progressTranslateX }] },
              ]}
            />
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlayRoot: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    backgroundColor: "#071120",
    alignItems: "center",
    justifyContent: "center",
  },
  fillLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  centerContent: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  illustrationBox: {
    width: "88%",
    maxWidth: 360,
    aspectRatio: IMAGE_ASPECT_RATIO,
    position: "relative",
  },
  artworkImage: {
    width: "100%",
    height: "100%",
  },
  tvScreenBounds: {
    position: "absolute",
    left: "5.96%",
    top: "22.27%",
    width: "65.72%",
    height: "56.55%",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  tvScreenAnimated: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tvFlashBeamWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  tvFlashGlow: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 22,
    backgroundColor: "#38BDF8",
    opacity: 0.65,
  },
  tvFlashCore: {
    width: "100%",
    height: 6,
    backgroundColor: "#FFFFFF",
    opacity: 0.95,
  },
  psLogoWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 6,
  },
  footerBlock: {
    marginTop: 28,
    alignItems: "center",
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 1.5,
  },
  loadingSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#94A3B8",
    marginTop: 6,
  },
  progressTrack: {
    width: PROGRESS_TRACK_WIDTH,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#1E293B",
    overflow: "hidden",
    marginTop: 16,
  },
  progressFill: {
    width: PROGRESS_TRACK_WIDTH,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#0194F3",
  },
});

export default AppSplashScreen;

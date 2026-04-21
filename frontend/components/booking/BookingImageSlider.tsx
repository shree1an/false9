import React, { useRef, useState } from "react";
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  ImageSourcePropType,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const ACCENT = "#D4FF00";
const SLIDER_HEIGHT = 380;

type SlideData = {
  image: ImageSourcePropType;
  category?: string;
  title?: string;
  tag?: string;
};

type Props = {
  slides?: SlideData[];
  images?: ImageSourcePropType[];
  courtName?: string;
};

export default function BookingImageSlider({ slides, images }: Props) {
  // Normalize: support both `slides` and legacy `images` prop
  const data: SlideData[] = slides ?? images?.map((img) => ({ image: img })) ?? [];

  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const onScroll = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(data.length - 1, index));
    scrollRef.current?.scrollTo({ x: clamped * width, animated: true });
    setActiveIndex(clamped);
  };

  const active = data[activeIndex];

  return (
    <View style={styles.wrapper}>
      {/* Scrollable images */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {data.map((slide, i) => (
          <View key={i} style={styles.slide}>
            <Image source={slide.image} style={styles.image} resizeMode="cover" />
          </View>
        ))}
      </ScrollView>

      {/* Deep gradient overlay — dark at bottom-left for text legibility */}
      <LinearGradient
        colors={[
          "transparent",
          "rgba(0,0,0,0.15)",
          "rgba(0,0,0,0.55)",
          "rgba(0,0,0,0.88)",
        ]}
        locations={[0, 0.35, 0.65, 1]}
        style={styles.gradient}
      />

      {/* Bottom blur strip */}
      <BlurView
        intensity={18}
        tint="dark"
        style={styles.bottomBlur}
        experimentalBlurMethod="dimezisBlurView"
      />

      {/* Image counter badge — top right */}
      <View style={styles.badge}>
        <Ionicons name="images-outline" size={11} color="rgba(255,255,255,0.8)" />
        <Text style={styles.badgeText}>
          {activeIndex + 1} / {data.length}
        </Text>
      </View>

      {/* Dot indicators — top center */}
      <View style={styles.dots}>
        {data.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => goTo(i)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === activeIndex ? ACCENT : "rgba(255,255,255,0.35)",
                  width: i === activeIndex ? 20 : 6,
                },
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Text overlay — bottom left */}
      {(active?.category || active?.title || active?.tag) && (
        <View style={styles.textOverlay}>
          {active.category && (
            <Text style={styles.category}>{active.category}</Text>
          )}
          {active.title && (
            <Text style={styles.title} numberOfLines={2}>
              {active.title}
            </Text>
          )}
          {active.tag && (
            <View style={styles.tagPill}>
              <Text style={styles.tagText}>{active.tag}</Text>
            </View>
          )}
        </View>
      )}

      {/* Left / Right arrows */}
      {activeIndex > 0 && (
        <TouchableOpacity
          style={[styles.arrow, styles.arrowLeft]}
          onPress={() => goTo(activeIndex - 1)}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={20} color="#fff" />
        </TouchableOpacity>
      )}
      {activeIndex < data.length - 1 && (
        <TouchableOpacity
          style={[styles.arrow, styles.arrowRight]}
          onPress={() => goTo(activeIndex + 1)}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width,
    height: SLIDER_HEIGHT,
    position: "relative",
    overflow: "hidden",
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  slide: { width, height: SLIDER_HEIGHT },
  image: { width: "100%", height: "100%" },

  // Full-cover gradient, heavy at the bottom
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SLIDER_HEIGHT,
  },

  // Subtle blur just at the very bottom edge
  bottomBlur: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },

  // Dot row — sits above the text overlay
  dots: {
    position: "absolute",
    bottom: 110,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },

  // Counter badge — top right
  badge: {
    position: "absolute",
    top: 14,
    right: 14,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },

  // Text overlay block — bottom left
  textOverlay: {
    position: "absolute",
    bottom: 24,
    left: 18,
    right: 80, // leave room so text doesn't bleed under right arrow
    gap: 6,
  },
  category: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  tagPill: {
    alignSelf: "flex-start",
    borderWidth: 1.5,
    borderColor: ACCENT,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginTop: 2,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "700",
    color: ACCENT,
    letterSpacing: 0.2,
  },

  // Nav arrows
  arrow: {
    position: "absolute",
    top: "50%",
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  arrowLeft: { left: 12 },
  arrowRight: { right: 12 },
});
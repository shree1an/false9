import React, { useRef, useState } from "react";
import {
  View,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
  ImageSourcePropType,
} from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

const { width } = Dimensions.get("window");

type Props = { images: ImageSourcePropType[] };

export default function BookingImageSlider({ images }: Props) {
  const C = useThemeColors();
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {images.map((img, i) => (
          <Image key={i} source={img} style={styles.image} resizeMode="cover" />
        ))}
      </ScrollView>

      {/* Dots */}
      <View style={styles.dots}>
        {images.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === activeIndex ? C.primary : "rgba(255,255,255,0.3)",
                width: i === activeIndex ? 20 : 6,
              },
            ]}
          />
        ))}
      </View>

      {/* Dark gradient overlay at bottom */}
      <View style={styles.overlay} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width, height: 260, position: "relative" },
  image: { width, height: 260 },
  overlay: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    height: 120,
    backgroundColor: "transparent",
    // fade handled by LinearGradient below if needed
  },
  dots: {
    position: "absolute",
    bottom: 14,
    alignSelf: "center",
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
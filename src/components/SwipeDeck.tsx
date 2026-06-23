import React, { useRef, useState } from "react";
import { Animated, PanResponder, StyleSheet, View, Text, Dimensions } from "react-native";
import { VerseCard } from "./VerseCard";
import { PrimaryButton } from "./PrimaryButton";
import { useTheme, type } from "@/theme";
import { Category, Verse } from "@/types";

const { width } = Dimensions.get("window");
const SWIPE_THRESHOLD = width * 0.28;

interface Props {
  verses: Verse[];
  categoriesById: Record<string, Category>;
  onMastered: (verse: Verse) => void;
  onSkip: (verse: Verse) => void;
}

/**
 * The "Today" learning queue. Swipe right (or tap "Mastered") to mark a
 * verse learned; swipe left (or tap "Next") to cycle it to the back of the
 * queue for another pass today.
 */
export function SwipeDeck({ verses, categoriesById, onMastered, onSkip }: Props) {
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const pan = useRef(new Animated.ValueXY()).current;

  const current = verses[index % Math.max(verses.length, 1)];

  const resetCard = () => {
    pan.setValue({ x: 0, y: 0 });
  };

  const advance = (action: "mastered" | "skip") => {
    if (!current) return;
    if (action === "mastered") onMastered(current);
    else onSkip(current);
    setIndex((i) => i + 1);
    resetCard();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 6,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          Animated.timing(pan, {
            toValue: { x: width, y: gesture.dy },
            duration: 220,
            useNativeDriver: false,
          }).start(() => advance("mastered"));
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          Animated.timing(pan, {
            toValue: { x: -width, y: gesture.dy },
            duration: 220,
            useNativeDriver: false,
          }).start(() => advance("skip"));
        } else {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  if (!current) {
    return (
      <View style={styles.empty}>
        <Text style={[type.screenTitle, { color: theme.text, textAlign: "center" }]}>
          Nothing queued
        </Text>
        <Text style={[type.body, { color: theme.textSecondary, textAlign: "center", marginTop: 8 }]}>
          Add a verse below to start today's queue.
        </Text>
      </View>
    );
  }

  const rotate = pan.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: ["-8deg", "0deg", "8deg"],
  });

  return (
    <View style={styles.wrap}>
      <Text style={[type.caption, { color: theme.textSecondary, marginBottom: 8 }]}>
        {(index % verses.length) + 1} of {verses.length} today
      </Text>

      <Animated.View
        {...panResponder.panHandlers}
        style={{ transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] }}
      >
        <VerseCard verse={current} category={current.category_id ? categoriesById[current.category_id] : null} />
      </Animated.View>

      <View style={styles.actionsRow}>
        <PrimaryButton label="Next" variant="secondary" onPress={() => advance("skip")} style={styles.actionBtn} />
        <PrimaryButton label="I memorized this" onPress={() => advance("mastered")} style={styles.actionBtn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%" },
  empty: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 24 },
  actionsRow: { flexDirection: "row", gap: 12, marginTop: 20 },
  actionBtn: { flex: 1 },
});

import { useMemo, useRef, useState } from "react";
import { Modal, PanResponder, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Level } from "../quiz";
import { Palette, useApp } from "../store";

/** Generic n-stop horizontal slider. Works with touch and mouse (web). */
export function StepSlider<T extends string | number>({
  steps,
  value,
  onChange,
}: {
  steps: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { theme } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [wrapW, setWrapW] = useState(0); // width of the whole slider block
  const [trackW, setTrackW] = useState(0); // width of the rail itself (after insets)
  const idx = Math.max(0, steps.findIndex((s) => s.key === value));
  const ratio = idx / (steps.length - 1);

  const setFromX = (x: number) => {
    if (trackW <= 0) return;
    const i = Math.max(0, Math.min(steps.length - 1, Math.round((x / trackW) * (steps.length - 1))));
    if (steps[i].key !== value) onChange(steps[i].key);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => setFromX(e.nativeEvent.locationX),
      onPanResponderMove: (e) => setFromX(e.nativeEvent.locationX),
    })
  ).current;

  // Inset the rail by wrapW/(2n) on each side so the stops land exactly on the
  // centers of the n flex:1 label cells below — pure flex layout, no absolute
  // positioning, so thumb and labels can never drift apart.
  const railInset = wrapW / (2 * steps.length);
  const thumbX = ratio * trackW;

  return (
    <View style={styles.sliderWrap} onLayout={(e) => setWrapW(e.nativeEvent.layout.width)}>
      <View
        style={[styles.track, { marginHorizontal: railInset }]}
        onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={styles.rail} />
        <View style={[styles.fill, { width: thumbX }]} />
        <View style={[styles.thumb, { left: thumbX }]} />
      </View>
      <View style={styles.sliderLabels}>
        {steps.map((s, i) => (
          <TouchableOpacity key={String(s.key)} style={styles.sliderLabelBtn} onPress={() => onChange(s.key)}>
            <Text style={[styles.sliderLabel, i === idx && styles.sliderLabelOn]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const LEVEL_STEPS: { key: Level; labelKey: string }[] = [
  { key: "easy", labelKey: "level_small" },
  { key: "medium", labelKey: "level_medium" },
  { key: "hard", labelKey: "level_hard" },
];

/** Difficulty slider (Easy / Medium / Hard) — labels come from i18n. */
export function DifficultySlider({ value, onChange }: { value: Level; onChange: (l: Level) => void }) {
  const { t } = useApp();
  return (
    <StepSlider
      steps={LEVEL_STEPS.map((s) => ({ key: s.key, label: t(s.labelKey) }))}
      value={value}
      onChange={onChange}
    />
  );
}

// Question-count slider labels: deliberately NOT translated (running joke stays English in FR too)
export const QUESTION_STEPS = [
  { key: 10, label: "Sprint (10)" },
  { key: 20, label: "Semi (20)" },
  { key: 40, label: "Marathon (40)" },
] as const;

/** Dropdown: a button that opens a modal list. `options` uses "all" for the no-filter choice. */
export function Dropdown({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const { theme } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [open, setOpen] = useState(false);
  return (
    <View>
      <TouchableOpacity style={styles.ddBtn} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={styles.ddText} numberOfLines={1}>
          {value === "all" ? "All" : value}
        </Text>
        <Ionicons name="chevron-down" size={16} color={theme.muted} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.card}>
            <ScrollView style={styles.cardScroll}>
              {options.map((o) => (
                <TouchableOpacity
                  key={o}
                  style={[styles.opt, o === value && styles.optOn]}
                  onPress={() => {
                    onChange(o);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.optText, o === value && styles.optTextOn]}>{o === "all" ? "All" : o}</Text>
                  {o === value && <Ionicons name="checkmark" size={16} color={theme.chipOnText} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    sliderWrap: { marginTop: 4 },
    track: { height: 36, justifyContent: "center" },
    rail: { position: "absolute", left: 0, right: 0, height: 4, borderRadius: 2, backgroundColor: p.border },
    fill: { position: "absolute", left: 0, height: 4, borderRadius: 2, backgroundColor: p.accentSoft },
    thumb: {
      position: "absolute",
      width: 24,
      height: 24,
      borderRadius: 12,
      marginLeft: -12,
      backgroundColor: p.btnBg,
      borderWidth: 3,
      borderColor: p.bg,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    sliderLabels: { flexDirection: "row", marginTop: 6 },
    sliderLabelBtn: { flex: 1, alignItems: "center", paddingVertical: 4 },
    sliderLabel: { fontSize: 12, color: p.muted },
    sliderLabelOn: { color: p.text, fontWeight: "700" },
    ddBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: p.card,
      borderWidth: 1,
      borderColor: p.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 13,
    },
    ddText: { fontSize: 14, color: p.text, flex: 1, marginRight: 8 },
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 },
    card: { backgroundColor: p.card, borderRadius: 16, borderWidth: 1, borderColor: p.border, overflow: "hidden" },
    cardScroll: { maxHeight: 320 },
    opt: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 13 },
    optOn: { backgroundColor: p.chipOnBg },
    optText: { fontSize: 14, color: p.text },
    optTextOn: { color: p.chipOnText, fontWeight: "600" },
  });
}

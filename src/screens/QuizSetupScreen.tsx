import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Level, Mode, Question, QuizFilters, availableCountries, availableMovements, buildRound, poolFor } from "../quiz";
import { DifficultySlider, Dropdown, QUESTION_STEPS, StepSlider } from "../components/Controls";
import { Palette, useApp } from "../store";

const LEVEL_DESCS: Record<Level, string> = {
  easy: "level_easy_desc",
  medium: "level_medium_desc",
  hard: "level_hard_desc",
};

export default function QuizSetupScreen({ onStart, onOpenScores }: { onStart: (round: Question[], mode: Mode) => void; onOpenScores: () => void }) {
  const { theme, t } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [mode, setMode] = useState<Mode>("round");
  const [level, setLevel] = useState<Level>("easy");
  const [questions, setQuestions] = useState<number>(10);
  const [movement, setMovement] = useState<string>("all");
  const [country, setCountry] = useState<string>("all");

  const filters: QuizFilters = { level, country, movement };
  const count = poolFor(filters).length;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>{t("quiz_title")}</Text>
      <Text style={styles.label}>{t("quiz_mode")}</Text>
      <View style={styles.segment}>
        {(["round", "streak"] as Mode[]).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.segBtn, mode === m && styles.segBtnOn]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.segText, mode === m && styles.segTextOn]}>{t(m === "round" ? "mode_round" : "mode_streak")}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.modeDesc}>{t(mode === "round" ? "mode_desc_round" : "mode_desc_streak")}</Text>
      <Text style={styles.label}>{t("quiz_difficulty")}</Text>
      <DifficultySlider value={level} onChange={setLevel} />
      <Text style={styles.label}>{t("quiz_questions")}</Text>
      {/* grayed out in Streak mode — there is no fixed round length there */}
      <View style={mode === "streak" ? styles.sliderOff : undefined} pointerEvents={mode === "streak" ? "none" : "auto"}>
        <StepSlider steps={QUESTION_STEPS as unknown as { key: number; label: string }[]} value={questions} onChange={setQuestions} />
      </View>
      <Text style={styles.label}>{t("quiz_movement")}</Text>
      <Dropdown value={movement} options={["all", ...availableMovements()]} onChange={setMovement} />
      <Text style={styles.label}>{t("quiz_country")}</Text>
      <Dropdown value={country} options={["all", ...availableCountries()]} onChange={setCountry} />
      <Text style={styles.note}>
        {t("quiz_available", { n: count })} · {t(LEVEL_DESCS[level])}
      </Text>
      <TouchableOpacity
        style={[styles.start, count < 4 && styles.startDisabled]}
        disabled={count < 4}
        onPress={() => onStart(buildRound(filters, mode === "round" ? Math.min(questions, Math.max(count, 4)) : Math.min(count, 100)), mode)}
      >
        <Text style={styles.startText}>{count < 4 ? t("quiz_not_enough") : t("quiz_start")}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.scoresBtn} onPress={onOpenScores}>
        <Text style={styles.scoresBtnText}>{t("quiz_scores")}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1 },
    content: { paddingHorizontal: 20, paddingBottom: 110 },
    h1: { fontSize: 34, fontWeight: "700", textAlign: "center", color: p.text, marginTop: 20, marginBottom: 12 },
    label: { fontSize: 13, fontWeight: "600", color: p.text, marginTop: 20, marginBottom: 8 },
    note: { fontSize: 12, color: p.muted, marginTop: 20 },
    modeDesc: { fontSize: 12, color: p.muted, marginTop: 8 },
    segment: { flexDirection: "row", backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 12, padding: 4 },
    segBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
    segBtnOn: { backgroundColor: p.btnBg },
    segText: { fontSize: 14, color: p.muted, fontWeight: "600" },
    segTextOn: { color: p.btnText },
    sliderOff: { opacity: 0.35 },
    start: { marginTop: 20, backgroundColor: p.btnBg, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 20, alignItems: "center" },
    startDisabled: { backgroundColor: p.disabled },
    startText: { color: p.btnText, fontWeight: "600", fontSize: 15 },
    scoresBtn: { marginTop: 12, borderWidth: 1, borderColor: p.accent, borderRadius: 14, paddingVertical: 13, alignItems: "center" },
    scoresBtnText: { color: p.accent, fontWeight: "600", fontSize: 14 },
  });
}

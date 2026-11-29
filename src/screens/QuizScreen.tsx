import { useEffect, useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Mode, Question } from "../quiz";
import { Palette, useApp } from "../store";

export default function QuizScreen({
  round,
  mode,
  onFinish,
}: {
  round: Question[];
  mode: Mode;
  onQuit: () => void; // kept for API compatibility; the tab bar already lets users leave
  onFinish: () => void;
}) {
  const { theme, t, recordResult } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // persist the result once when the round ends
  useEffect(() => {
    if (done) recordResult(mode, { pct, score, total: round.length * 10, bestStreak });
  }, [done]);

  const pct = Math.round((score / (round.length * 10)) * 100);
  const resultKey =
    pct === 100 ? "res_perfect" :
    pct >= 80 ? "res_great" :
    pct >= 60 ? "res_good" :
    pct >= 40 ? "res_meh" : "res_poop";

  if (done) {
    return (
      <View style={styles.doneRoot}>
        <Image source={require("../../assets/joconde.jpg")} style={StyleSheet.absoluteFill} resizeMode="cover" />
        {/* full-bleed translucent scrim keeps the text readable over the Joconde */}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.darkScrim }]} />
        <View style={styles.done}>
          <Text style={styles.emoji}>{t(resultKey).split(" ")[0]}</Text>
          <Text style={styles.h1}>{t(resultKey).split(" ").slice(1).join(" ")}</Text>
          <Text style={styles.scoreFinal}>{t("quiz_score", { s: score, p: pct })}</Text>
          {mode === "streak" && <Text style={styles.scoreFinal}>{t("res_streak", { n: bestStreak })}</Text>}
          <Btn label={t("new_round")} onPress={onFinish} styles={styles} />
        </View>
      </View>
    );
  }

  const q = round[i];
  const right = picked !== null;

  function pick(painterId: string) {
    if (right) return;
    setPicked(painterId);
    if (painterId === q.answer.id) {
      setScore((s) => s + 10);
      setStreak((s) => {
        const n = s + 1;
        setBestStreak((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0); // streak goes back to zero on a miss
    }
  }

  function next() {
    // In Streak mode a wrong answer ends the run
    if (mode === "streak" && picked !== null && picked !== q.answer.id) { setDone(true); return; }
    if (i === round.length - 1) { setDone(true); return; }
    setI(i + 1);
    setPicked(null);
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.top}>
          <Text style={styles.qn}>{i + 1} / {round.length}</Text>
          <View style={styles.bar}><View style={[styles.fill, { width: `${(i / round.length) * 100}%` }]} /></View>
          {mode === "streak" ? <Text style={styles.score}>🔥 {streak}</Text> : <Text style={styles.score}>{score} pts</Text>}
        </View>
        {/* Full painting, unresized: original Commons file shown with `contain` so portraits
            are never cropped — the whole canvas, face included, stays visible. */}
        <View style={styles.artFrame}>
          <Image source={{ uri: q.painting.image }} style={styles.art} resizeMode="contain" />
        </View>
        <View style={styles.options}>
          {q.options.map((o) => {
            const isAnswer = o.id === q.answer.id;
            const isPicked = picked === o.id;
            const style = !right
              ? styles.opt
              : isAnswer
                ? styles.optRight
                : isPicked
                  ? styles.optWrong
                  : styles.optDim;
            return (
              <TouchableOpacity key={o.id} style={[style, styles.optCell]} onPress={() => pick(o.id)}>
                <Text style={styles.optText} numberOfLines={2}>{o.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {right && (
          <View style={styles.feedback}>
            <Text style={styles.fbTitle}>{picked === q.answer.id ? t("quiz_correct") : t("quiz_it_was", { name: q.answer.name })}</Text>
            <Text style={styles.fbText}>
              {q.painting.title}
              {q.painting.year ? ` · ${q.painting.year}` : ""}
              {q.answer.movement ? ` · ${q.answer.movement}` : ""}
            </Text>
            <Btn label={i === round.length - 1 ? t("quiz_see_results") : t("quiz_next")} onPress={next} styles={styles} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Btn({ label, onPress, styles }: { label: string; onPress: () => void; styles: ReturnType<typeof makeStyles> }) {
  return (
    <TouchableOpacity style={styles.btn} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1, overflow: "hidden", backgroundColor: p.bg },
    scroll: { flexGrow: 1, paddingBottom: 28 },
    doneRoot: { flex: 1 },
    done: { flex: 1, paddingHorizontal: 24, justifyContent: "center" },
    top: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, marginTop: 12, marginBottom: 12 },
    qn: { fontSize: 12, color: p.muted, fontWeight: "600" },
    bar: { flex: 1, height: 5, backgroundColor: p.border, borderRadius: 4, marginHorizontal: 12, overflow: "hidden" },
    fill: { height: 5, backgroundColor: p.accentSoft },
    score: { fontSize: 12, fontWeight: "600", color: p.text },
    // flex:1 + minHeight → the painting frame absorbs ALL space left between the
    // top bar and the answer grid (ScrollView content flexGrow makes it fill)
    artFrame: { flex: 1, minHeight: 220, marginHorizontal: 20, marginBottom: 4, borderRadius: 16, backgroundColor: p.card, borderWidth: 1, borderColor: p.border, overflow: "hidden" },
    art: { width: "100%", height: "100%" },
    options: { flexDirection: "row", flexWrap: "wrap", gap: 10, padding: 16, justifyContent: "space-between" },
    optCell: { flexBasis: "48%", flexGrow: 1 },
    opt: { backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, alignItems: "center" },
    optRight: { backgroundColor: p.okBg, borderWidth: 1, borderColor: p.ok, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, alignItems: "center" },
    optWrong: { backgroundColor: p.wrongBg, borderWidth: 1, borderColor: p.wrong, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, alignItems: "center" },
    optDim: { backgroundColor: p.bg, borderWidth: 1, borderColor: p.border, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, alignItems: "center", opacity: 0.5 },
    optText: { fontSize: 14, fontWeight: "500", color: p.text, textAlign: "center", lineHeight: 18 },
    feedback: { paddingHorizontal: 20 },
    fbTitle: { fontSize: 16, fontWeight: "600", color: p.text },
    fbText: { fontSize: 13, color: p.muted, marginTop: 4 },
    btn: { marginTop: 20, backgroundColor: p.btnBg, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 20, alignItems: "center" },
    btnText: { color: p.btnText, fontWeight: "600", fontSize: 15 },
    h1: { fontSize: 26, fontWeight: "600", textAlign: "center", color: p.text },
    emoji: { fontSize: 56, textAlign: "center", marginBottom: 12 },
    scoreFinal: { fontSize: 14, color: p.muted, textAlign: "center", marginTop: 8, marginBottom: 8 },
  });
}

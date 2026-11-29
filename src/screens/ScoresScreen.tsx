import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Palette, useApp } from "../store";

export default function ScoresScreen({ onBack }: { onBack: () => void }) {
  const { theme, t, scores } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const hasAny = scores.round || scores.streak;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.back} onPress={onBack}>{t("detail_back")}</Text>
      <Text style={styles.h1}>{t("scores_title")}</Text>
      {!hasAny && <Text style={styles.muted}>{t("scores_empty")}</Text>}

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Ionicons name="ribbon" size={22} color={theme.accent} />
          <Text style={styles.cardTitle}>{t("mode_round")}</Text>
        </View>
        {scores.round ? (
          <Text style={styles.big}>{scores.round.pct}%</Text>
        ) : (
          <Text style={styles.muted}>—</Text>
        )}
        {scores.round && (
          <Text style={styles.muted}>{t("scores_round_detail", { s: scores.round.score, t: scores.round.total })}</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Ionicons name="flame" size={22} color={theme.accentSoft} />
          <Text style={styles.cardTitle}>{t("mode_streak")}</Text>
        </View>
        {scores.streak ? (
          <Text style={styles.big}>{t("scores_best_streak", { n: scores.streak.bestStreak })}</Text>
        ) : (
          <Text style={styles.muted}>—</Text>
        )}
      </View>
    </ScrollView>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1 },
    content: { paddingHorizontal: 20, paddingBottom: 40 },
    back: { paddingTop: 14, paddingBottom: 10, fontSize: 14, color: p.accent, fontWeight: "500" },
    h1: { fontSize: 26, fontWeight: "600", color: p.text, marginBottom: 16 },
    muted: { color: p.muted, fontSize: 13 },
    card: { backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 14, padding: 16, marginBottom: 12 },
    cardHead: { flexDirection: "row", alignItems: "center", gap: 8 },
    cardTitle: { fontSize: 15, fontWeight: "600", color: p.text },
    big: { fontSize: 34, fontWeight: "700", color: p.text, marginTop: 8 },
  });
}

import { useMemo } from "react";
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { painterById } from "../data";
import { Palette, useApp } from "../store";

export default function PainterScreen({ painterId, onBack }: { painterId: string; onBack: () => void }) {
  const { theme, t } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const painter = painterById.get(painterId);
  if (!painter) return null;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.back} onPress={onBack}>{t("detail_back")}</Text>
      <Text style={styles.h1}>{painter.name}</Text>
      <Text style={styles.meta}>
        {[painter.born ?? "?", painter.died ?? "?"].join(" – ")}
        {painter.movement ? ` · ${painter.movement}` : ""}
        {painter.country ? ` · ${painter.country}` : ""}
      </Text>
      <View style={styles.bio}>
        <Text style={styles.bioText}>{painter.bio ?? t("painter_no_bio")}</Text>
        {painter.wikiUrl && (
          <TouchableOpacity onPress={() => Linking.openURL(painter.wikiUrl!)}>
            <Text style={styles.link}>{t("painter_know_more")}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: p.bg },
    content: { paddingHorizontal: 20, paddingBottom: 40 },
    back: { paddingTop: 14, paddingBottom: 10, fontSize: 14, color: p.accent, fontWeight: "500" },
    h1: { fontSize: 26, fontWeight: "600", color: p.text },
    meta: { fontSize: 13, color: p.muted, marginTop: 4 },
    bio: { marginTop: 16, backgroundColor: p.card, borderRadius: 12, borderWidth: 1, borderColor: p.border, padding: 16 },
    bioText: { fontSize: 14, lineHeight: 22, color: p.text },
    link: { color: p.accent, marginTop: 12, fontWeight: "600" },
  });
}

import { useMemo } from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { LANGS, Lang } from "../i18n";
import { Palette, useApp } from "../store";

export default function SettingsScreen() {
  const { theme, t, settings, setLang, setDark } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.root}>
      <Text style={styles.h1}>{t("settings_title")}</Text>

      <Text style={styles.label}>{t("settings_language")}</Text>
      <View style={styles.segment}>
        {LANGS.map((l) => (
          <TouchableOpacity
            key={l.key}
            style={[styles.segBtn, settings.lang === l.key && styles.segBtnOn]}
            onPress={() => setLang(l.key as Lang)}
          >
            <Text style={[styles.segText, settings.lang === l.key && styles.segTextOn]}>{l.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.row}>
        <Text style={styles.rowText}>{t("settings_dark")}</Text>
        <Switch value={settings.dark} onValueChange={setDark} trackColor={{ false: theme.border, true: theme.accentSoft }} thumbColor="#fff" />
      </View>
    </View>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1, paddingHorizontal: 20 },
    h1: { fontSize: 26, fontWeight: "600", color: p.text, marginTop: 16, marginBottom: 8 },
    label: { fontSize: 13, fontWeight: "600", color: p.text, marginTop: 20, marginBottom: 8 },
    segment: { flexDirection: "row", backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 12, padding: 4 },
    segBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
    segBtnOn: { backgroundColor: p.btnBg },
    segText: { fontSize: 14, color: p.muted, fontWeight: "600" },
    segTextOn: { color: p.btnText },
    row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, marginTop: 20 },
    rowText: { fontSize: 15, color: p.text, fontWeight: "500" },
  });
}

import { useEffect, useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppProvider, useApp } from "./store";
import GalleryScreen from "./screens/GalleryScreen";
import DetailScreen from "./screens/DetailScreen";
import PainterScreen from "./screens/PainterScreen";
import SavedScreen from "./screens/SavedScreen";
import CollectionScreen from "./screens/CollectionScreen";
import QuizSetupScreen from "./screens/QuizSetupScreen";
import QuizScreen from "./screens/QuizScreen";
import SettingsScreen from "./screens/SettingsScreen";
import ScoresScreen from "./screens/ScoresScreen";
import { paintingById } from "./data";
import { Mode, Question } from "./quiz";

type Tab = "gallery" | "quiz" | "saved" | "settings";
type Route =
  | { name: "tabs" }
  | { name: "detail"; paintingId: string }
  | { name: "painter"; painterId: string }
  | { name: "collection"; collection: string }
  | { name: "scores" };

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

function Shell() {
  const insets = useSafeAreaInsets();
  const { theme, t } = useApp();
  const [tab, setTab] = useState<Tab>("gallery");
  const [view, setView] = useState<Route>({ name: "tabs" });
  const [round, setRound] = useState<{ q: Question[]; mode: Mode } | null>(null);
  // Welcome overlay shown briefly on cold start (native splash covers the launch itself)
  const [welcome, setWelcome] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setWelcome(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  const tabs: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "gallery", label: t("tabs_browse"), icon: "grid" },
    { key: "quiz", label: t("tabs_quiz"), icon: "sparkles" },
    { key: "saved", label: t("tabs_saved"), icon: "star" },
    { key: "settings", label: t("tabs_settings"), icon: "settings" },
  ];

  const body = useMemo(() => {
    if (view.name === "detail") {
      const p = paintingById.get(view.paintingId);
      if (p) return <DetailScreen painting={p} onBack={() => setView({ name: "tabs" })} onOpenPainter={(id) => setView({ name: "painter", painterId: id })} />;
    }
    if (view.name === "painter") return <PainterScreen painterId={view.painterId} onBack={() => setView({ name: "tabs" })} />;
    if (view.name === "collection") return <CollectionScreen collection={view.collection} onBack={() => setView({ name: "tabs" })} onOpen={(id) => setView({ name: "detail", paintingId: id })} />;
    if (view.name === "scores") return <ScoresScreen onBack={() => setView({ name: "tabs" })} />;
    if (round) return <QuizScreen round={round.q} mode={round.mode} onQuit={() => setRound(null)} onFinish={() => setRound(null)} />;
    if (tab === "quiz") return <QuizSetupScreen onStart={(q, mode) => setRound({ q, mode })} onOpenScores={() => setView({ name: "scores" })} />;
    if (tab === "saved") return <SavedScreen onOpenCollection={(name) => setView({ name: "collection", collection: name })} />;
    if (tab === "settings") return <SettingsScreen />;
    return <GalleryScreen onOpen={(id) => setView({ name: "detail", paintingId: id })} />;
  }, [view, round, tab]);

  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.root}>
      <StatusBar style={useApp().settings.dark ? "light" : "dark"} />
      <SafeAreaView edges={["top"]} style={styles.body}>
        <View style={styles.content}>{body}</View>
      </SafeAreaView>
      <View style={[styles.tabbar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {tabs.map((tb) => {
          const active = tab === tb.key && view.name === "tabs" && !round;
          return (
            <TouchableOpacity
              key={tb.key}
              style={styles.tab}
              onPress={() => { setView({ name: "tabs" }); setRound(null); setTab(tb.key); }}
            >
              <Ionicons name={tb.icon} size={22} color={active ? theme.accent : theme.muted} />
              <Text style={[styles.tabLabel, { color: active ? theme.accent : theme.muted }, active && styles.tabLabelOn]}>{tb.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {welcome && (
        <View style={[styles.welcome, { backgroundColor: theme.bg }]} pointerEvents="none">
          <Image source={require("../assets/joconde.jpg")} style={styles.welcomeImg} resizeMode="contain" />
          <Text style={[styles.welcomeTitle, { color: theme.text }]}>Swan Art</Text>
          <Text style={[styles.welcomeTag, { color: theme.muted }]}>{t("welcome_tag")}</Text>
        </View>
      )}
    </View>
  );
}

function makeStyles(p: ReturnType<typeof useApp>["theme"]) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: p.bg },
    body: { flex: 1 },
    content: { flex: 1, width: "100%", maxWidth: 640, alignSelf: "center" },
    tabbar: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.border, backgroundColor: p.tabbarBg, paddingTop: 8 },
    tab: { flex: 1, alignItems: "center", gap: 3, paddingVertical: 4 },
    tabLabel: { fontSize: 11 },
    tabLabelOn: { fontWeight: "600" },
    welcome: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, alignItems: "center", justifyContent: "center", gap: 10, paddingBottom: 60 },
    welcomeImg: { width: "62%", aspectRatio: 1280 / 1908, borderRadius: 12 },
    welcomeTitle: { fontSize: 48, fontWeight: "800", letterSpacing: 1 },
    welcomeTag: { fontSize: 15 },
  });
}

import { useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DEFAULT_COLLECTION, Palette, useApp } from "../store";

export default function SavedScreen({ onOpenCollection }: { onOpenCollection: (name: string) => void }) {
  const { theme, t, collections, collectionNames, createCollection, deleteCollection } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");

  const create = () => {
    if (createCollection(name)) {
      setName("");
      setModalOpen(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>{t("saved_title")}</Text>
      {collectionNames.length === 0 && <Text style={styles.muted}>{t("saved_empty")}</Text>}
      {collectionNames.map((c) => (
        <TouchableOpacity key={c} style={styles.row} onPress={() => onOpenCollection(c)} activeOpacity={0.8}>
          <Ionicons name={c === DEFAULT_COLLECTION ? "star" : "albums"} size={22} color={theme.accent} />
          <View style={styles.rowText}>
            <Text style={styles.rowName}>{c}</Text>
            <Text style={styles.rowCount}>{t("saved_count", { n: collections[c]?.length ?? 0 })}</Text>
          </View>
          {c !== DEFAULT_COLLECTION && (
            <TouchableOpacity
              style={styles.delBtn}
              onPress={() => deleteCollection(c)}
              hitSlop={12}
            >
              <Ionicons name="trash-outline" size={18} color={theme.wrong} />
            </TouchableOpacity>
          )}
          <Ionicons name="chevron-forward" size={18} color={theme.muted} />
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.newBtn} onPress={() => setModalOpen(true)}>
        <Text style={styles.newBtnText}>{t("saved_new")}</Text>
      </TouchableOpacity>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setModalOpen(false)}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t("saved_new")}</Text>
            <TextInput
              style={styles.input}
              placeholder={t("picker_new_ph")}
              placeholderTextColor={theme.muted}
              value={name}
              onChangeText={setName}
              autoFocus
              onSubmitEditing={create}
            />
            <View style={styles.cardBtns}>
              <TouchableOpacity onPress={() => setModalOpen(false)} style={styles.cardBtnGhost}>
                <Text style={styles.cardBtnGhostText}>{t("saved_cancel")}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={create} style={styles.cardBtn}>
                <Text style={styles.cardBtnText}>{t("saved_create")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1 },
    content: { paddingHorizontal: 20, paddingBottom: 40 },
    h1: { fontSize: 26, fontWeight: "600", color: p.text, marginTop: 16, marginBottom: 12 },
    muted: { color: p.muted, fontSize: 13 },
    row: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 10 },
    rowText: { flex: 1 },
    rowName: { fontSize: 15, fontWeight: "600", color: p.text },
    rowCount: { fontSize: 12, color: p.muted, marginTop: 2 },
    delBtn: { padding: 4 },
    newBtn: { marginTop: 8, borderWidth: 1, borderColor: p.accent, borderRadius: 12, paddingVertical: 13, alignItems: "center" },
    newBtnText: { color: p.accent, fontWeight: "600", fontSize: 14 },
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 },
    card: { backgroundColor: p.card, borderRadius: 16, borderWidth: 1, borderColor: p.border, padding: 16 },
    cardTitle: { fontSize: 16, fontWeight: "600", color: p.text, marginBottom: 10 },
    input: { borderWidth: 1, borderColor: p.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: p.text, backgroundColor: p.bg },
    cardBtns: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 14 },
    cardBtn: { backgroundColor: p.btnBg, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
    cardBtnText: { color: p.btnText, fontWeight: "600" },
    cardBtnGhost: { paddingHorizontal: 16, paddingVertical: 10 },
    cardBtnGhostText: { color: p.muted, fontWeight: "600" },
  });
}

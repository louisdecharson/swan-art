import { useMemo, useState } from "react";
import { Image, Linking, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Painting, painterById } from "../data";
import { DEFAULT_COLLECTION, Palette, useApp } from "../store";

export default function DetailScreen({
  painting,
  onBack,
  onOpenPainter,
}: {
  painting: Painting;
  onBack: () => void;
  onOpenPainter: (painterId: string) => void;
}) {
  const { theme, t, collections, collectionNames, collectionsOf, addToCollection, removeFromCollection, createCollection } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const painter = painterById.get(painting.painterId);
  const inCollections = collectionsOf(painting.id);

  const toggle = (name: string) => {
    if (collections[name]?.includes(painting.id)) removeFromCollection(name, painting.id);
    else addToCollection(name, painting.id);
  };

  const create = () => {
    if (createCollection(newName)) {
      addToCollection(newName.trim(), painting.id);
      setNewName("");
      setPickerOpen(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.back} onPress={onBack}>{t("detail_back")}</Text>
      <View style={styles.heroFrame}>
        <Image source={{ uri: painting.image }} style={styles.hero} resizeMode="contain" />
      </View>
      <View style={styles.body}>
        <Text style={styles.h1}>{painting.title}</Text>
        <TouchableOpacity onPress={() => painter && onOpenPainter(painter.id)}>
          <Text style={styles.painter}>
            {painter?.name ?? "?"}
            {painting.year ? ` · ${painting.year}` : ""}
          </Text>
        </TouchableOpacity>
        {painter?.movement && <Text style={styles.meta}>{painter.movement}{painter.country ? ` · ${painter.country}` : ""}</Text>}
        <Text style={styles.credit}>{t("detail_credit", { source: painting.source })}</Text>

        <Btn label={t("detail_save")} onPress={() => setPickerOpen(true)} styles={styles} />
        {inCollections.length > 0 && (
          <Text style={styles.inCollections}>{t("detail_in_collections", { names: inCollections.join(", ") })}</Text>
        )}
      </View>

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setPickerOpen(false)}>
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>{t("picker_title")}</Text>
            <ScrollView style={styles.pickerList}>
              {collectionNames.map((name) => {
                const has = collections[name]?.includes(painting.id);
                return (
                  <TouchableOpacity key={name} style={styles.pickerRow} onPress={() => toggle(name)}>
                    <Text style={styles.pickerRowText}>{name}{name === DEFAULT_COLLECTION && !has ? "" : ""}</Text>
                    {has && <Ionicons name="checkmark" size={18} color={theme.accent} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.newRow}>
              <TextInput
                style={styles.newInput}
                placeholder={t("picker_new_ph")}
                placeholderTextColor={theme.muted}
                value={newName}
                onChangeText={setNewName}
                onSubmitEditing={create}
              />
              <TouchableOpacity style={styles.newBtn} onPress={create}>
                <Text style={styles.newBtnText}>{t("saved_create")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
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
    root: { flex: 1, backgroundColor: p.bg },
    scrollContent: { paddingBottom: 40 },
    back: { paddingTop: 14, paddingBottom: 10, paddingHorizontal: 20, fontSize: 14, color: p.accent, fontWeight: "500" },
    heroFrame: { marginHorizontal: 20, borderRadius: 16, backgroundColor: p.card, borderWidth: 1, borderColor: p.border, overflow: "hidden" },
    hero: { width: "100%", height: 420 },
    body: { padding: 20 },
    h1: { fontSize: 22, fontWeight: "600", color: p.text },
    painter: { fontSize: 15, color: p.accent, fontWeight: "600", marginTop: 4 },
    meta: { fontSize: 13, color: p.muted, marginTop: 2 },
    credit: { fontSize: 10, color: p.muted, marginTop: 10, borderTopWidth: 1, borderTopColor: p.border, paddingTop: 10 },
    btn: { marginTop: 16, backgroundColor: p.btnBg, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 20, alignItems: "center" },
    btnText: { color: p.btnText, fontSize: 15, fontWeight: "600" },
    inCollections: { fontSize: 12, color: p.muted, marginTop: 10 },
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 },
    pickerCard: { backgroundColor: p.card, borderRadius: 16, borderWidth: 1, borderColor: p.border, padding: 16 },
    pickerTitle: { fontSize: 16, fontWeight: "600", color: p.text, marginBottom: 8 },
    pickerList: { maxHeight: 260 },
    pickerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: p.border },
    pickerRowText: { fontSize: 15, color: p.text },
    newRow: { flexDirection: "row", gap: 8, marginTop: 12 },
    newInput: { flex: 1, borderWidth: 1, borderColor: p.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: p.text, backgroundColor: p.bg },
    newBtn: { backgroundColor: p.btnBg, borderRadius: 10, paddingHorizontal: 16, justifyContent: "center" },
    newBtnText: { color: p.btnText, fontWeight: "600" },
  });
}

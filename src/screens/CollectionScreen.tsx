import { useMemo } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { paintingById, painterById, thumb } from "../data";
import { Palette, useApp } from "../store";

export default function CollectionScreen({
  collection,
  onBack,
  onOpen,
}: {
  collection: string;
  onBack: () => void;
  onOpen: (paintingId: string) => void;
}) {
  const { theme, t, collections, removeFromCollection } = useApp();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const ids = collections[collection] ?? [];
  const items = ids.map((id) => paintingById.get(id)).filter((w): w is NonNullable<typeof w> => !!w);

  return (
    <View style={styles.root}>
      <Text style={styles.back} onPress={onBack}>{t("detail_back")}</Text>
      <Text style={styles.h1}>{collection}</Text>
      <Text style={styles.hint}>{t("saved_count", { n: items.length })} · {t("saved_remove_hint")}</Text>
      <FlatList
        data={items}
        keyExtractor={(w) => w.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.tile} onPress={() => onOpen(item.id)} activeOpacity={0.85}>
            <Image source={{ uri: thumb(item.image, 400) }} style={styles.img} resizeMode="cover" />
            <TouchableOpacity style={styles.remove} onPress={() => removeFromCollection(collection, item.id)} hitSlop={10}>
              <Ionicons name="close-circle" size={22} color={theme.wrong} />
            </TouchableOpacity>
            <Text style={styles.t} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.a} numberOfLines={1}>{painterById.get(item.painterId)?.name}{item.year ? `, ${item.year}` : ""}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1, paddingHorizontal: 20 },
    back: { paddingTop: 14, paddingBottom: 10, fontSize: 14, color: p.accent, fontWeight: "500" },
    h1: { fontSize: 24, fontWeight: "600", color: p.text },
    hint: { fontSize: 12, color: p.muted, marginTop: 4, marginBottom: 12 },
    grid: { gap: 12, paddingBottom: 24 },
    tile: { flex: 1, backgroundColor: p.card, borderRadius: 12, borderWidth: 1, borderColor: p.border, overflow: "hidden", maxWidth: "48%" },
    img: { width: "100%", height: 140, backgroundColor: p.border },
    remove: { position: "absolute", top: 6, right: 6, zIndex: 2 },
    t: { fontSize: 13, fontWeight: "500", color: p.text, padding: 8, paddingBottom: 2 },
    a: { fontSize: 11, color: p.muted, paddingHorizontal: 8, paddingBottom: 10 },
  });
}

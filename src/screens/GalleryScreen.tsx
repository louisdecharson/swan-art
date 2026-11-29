import { useMemo, useState } from "react";
import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Painter, Painting, painterById, paintings, thumb } from "../data";
import { Palette, useApp } from "../store";

export default function GalleryScreen({ onOpen }: { onOpen: (paintingId: string) => void }) {
  const { theme, t } = useApp();
  const [search, setSearch] = useState("");
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const items = useMemo(() => {
    if (!search.trim()) return paintings.slice(0, 200);
    const q = search.toLowerCase();
    return paintings
      .filter((w) => {
        const p = painterById.get(w.painterId);
        return w.title.toLowerCase().includes(q) || (p?.name ?? "").toLowerCase().includes(q);
      })
      .slice(0, 200);
  }, [search]);

  return (
    <View style={styles.root}>
      <Text style={styles.h1}>{t("gallery_title")}</Text>
      <TextInput
        style={styles.search}
        placeholder={t("gallery_search")}
        placeholderTextColor={theme.muted}
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={items}
        keyExtractor={(w) => w.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={<Text style={styles.empty}>{t("gallery_empty")}</Text>}
        renderItem={({ item }) => (
          <Tile painting={item} painter={painterById.get(item.painterId)!} onPress={() => onOpen(item.id)} styles={styles} theme={theme} />
        )}
      />
    </View>
  );
}

function Tile({ painting, painter, onPress, styles, theme }: { painting: Painting; painter: Painter; onPress: () => void; styles: ReturnType<typeof makeStyles>; theme: Palette }) {
  return (
    <TouchableOpacity style={styles.tile} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: thumb(painting.image, 400) }} style={styles.img} resizeMode="cover" />
      <Text style={styles.t} numberOfLines={1}>{painting.title}</Text>
      <Text style={styles.a} numberOfLines={1}>{painter?.name}{painting.year ? `, ${painting.year}` : ""}</Text>
    </TouchableOpacity>
  );
}

function makeStyles(p: Palette) {
  return StyleSheet.create({
    root: { flex: 1, paddingHorizontal: 20 },
    h1: { fontSize: 26, fontWeight: "600", color: p.text, marginTop: 16, marginBottom: 12 },
    search: { backgroundColor: p.card, borderWidth: 1, borderColor: p.border, borderRadius: 10, padding: 10, marginBottom: 12, color: p.text },
    grid: { gap: 12, paddingBottom: 24 },
    tile: { flex: 1, backgroundColor: p.card, borderRadius: 12, borderWidth: 1, borderColor: p.border, overflow: "hidden", maxWidth: "48%" },
    img: { width: "100%", height: 180, backgroundColor: p.border },
    t: { fontSize: 13, fontWeight: "500", color: p.text, padding: 8, paddingBottom: 2 },
    a: { fontSize: 11, color: p.muted, paddingHorizontal: 8, paddingBottom: 10 },
    empty: { color: p.muted, textAlign: "center", marginTop: 40 },
  });
}

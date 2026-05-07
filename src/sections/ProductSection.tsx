import React, { useRef, useEffect, useState } from "react";
import { View, Text, Animated, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { getFlashSaleProducts } from "@/services/api";
import { imageMap } from "@/data/products";
import { useCategory } from "@/context/CategoryContext";

function AnimatedCard({ item, index }: { item: any; index: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation<any>();

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      delay: index * 80,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: anim,
          transform: [{
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          }],
        },
      ]}
    >
      <View style={styles.badgeWrap}>
        <Text style={styles.badgeText}>🔥 Sale</Text>
      </View>

      <View style={styles.imageWrapper}>
        <Image source={item.image} style={styles.image} resizeMode="cover" />
      </View>

      <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.price}>{item.price}</Text>
      <Text style={styles.oldPrice}>{item.oldPrice}</Text>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.btnCart}>
          <Text style={styles.btnCartText}>🛒</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnDetail}
          onPress={() => navigation.navigate("ProductDetail", { product: item })}
        >
          <Text style={styles.btnDetailText}>Chi tiết</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

export default function FlashSale() {
  const { activeCategory } = useCategory();
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    getFlashSaleProducts()
      .then((data) => {
        const mapped = data.map((item: any) => ({
          ...item,
          id:    String(item.id),
          image: imageMap[item.imageUrl] ?? require("../assets/img5.jpg"),
        }));
        setAllProducts(mapped);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Lọc theo category đang chọn
  const filtered = activeCategory === "all"
    ? allProducts
    : allProducts.filter(p => p.cat === activeCategory);

  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔥 Sản Phẩm Giảm Giá</Text>
        <Text style={styles.headerSub}>Ưu đãi hôm nay — giảm đến 33%</Text>
      </View>

      {loading ? (
        <View style={{ paddingVertical: 40, alignItems: "center" }}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={{ color: "#81c784", marginTop: 8 }}>Đang tải...</Text>
        </View>
      ) : error ? (
        <View style={{ paddingVertical: 20, alignItems: "center" }}>
          <Text style={{ color: "#d32f2f" }}>❌ {error}</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {filtered.map((item, index) => (
            <AnimatedCard key={item.id} item={item} index={index} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#2e7d32",
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    borderRadius: 12,
    marginBottom: 10,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  headerSub:   { fontSize: 12, color: "#a5d6a7", marginTop: 3 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    backgroundColor: "#f1f8e9",
    borderRadius: 12,
    padding: 6,
  },
  card: {
    width: "24%",
    backgroundColor: "#fff",
    marginBottom: 10,
    borderRadius: 12,
    padding: 6,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#c8e6c9",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    position: "relative",
  },
  imageWrapper: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#f5f5f5",
    marginBottom: 4,
  },
  image:    { width: "100%", height: "100%" },
  badgeWrap: {
    position: "absolute", top: 4, left: 4,
    backgroundColor: "#e53935",
    borderRadius: 20,
    paddingHorizontal: 4, paddingVertical: 1,
    zIndex: 1,
  },
  badgeText:    { color: "#fff", fontSize: 8, fontWeight: "bold" },
  name:         { fontSize: 10, fontWeight: "bold", color: "#1b5e20", textAlign: "center" },
  price:        { fontSize: 11, fontWeight: "bold", color: "#d32f2f" },
  oldPrice:     { fontSize: 9, color: "#bdbdbd", textDecorationLine: "line-through", marginBottom: 4 },
  btnRow:       { flexDirection: "row", width: "100%", gap: 2 },
  btnCart:      { backgroundColor: "#2e7d32", borderRadius: 6, paddingHorizontal: 6, minHeight: 26, alignItems: "center", justifyContent: "center" },
  btnCartText:  { fontSize: 10 },
  btnDetail:    { flex: 1, borderWidth: 1, borderColor: "#2e7d32", borderRadius: 6, minHeight: 26, alignItems: "center", justifyContent: "center" },
  btnDetailText:{ color: "#2e7d32", fontSize: 8, fontWeight: "bold" },
});
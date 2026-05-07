import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  useWindowDimensions,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useProducts } from "@/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { useCategory } from "@/context/CategoryContext"; // ← thêm

export default function ProductDetailScreen() {
  const { width } = useWindowDimensions();
  const isWeb = width > 768;

  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { product } = route.params;

  const addToCart = useCartStore((s) => s.addToCart);
  const { activeCategory, setActiveCategory } = useCategory(); // ← thêm

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product.image);
  const [liked, setLiked] = useState(false);

  // ← sửa: lọc theo activeCategory từ context
  const { products } = useProducts(activeCategory === "all" ? product.cat : activeCategory);
const relatedProducts = products.filter((p) => p.id !== product.id);

  const images = [product.image, product.image, product.image];

  const handleAddToCart = () => {
    addToCart(product, quantity);
    navigation.navigate("Cart");
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigation.navigate("Checkout");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.centerWrap, { maxWidth: isWeb ? 960 : "100%" }]}>

          <View style={[styles.topSection, isWeb && styles.topSectionWeb]}>

            {/* LEFT — IMAGE */}
            <View style={[styles.imageCol, isWeb && styles.imageColWeb]}>
              <View style={styles.imageWrap}>
                <Image source={selectedImage} style={styles.mainImage} />

                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => navigation.goBack()}
                >
                  <Text style={styles.backArrow}>‹</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.likeBtn}
                  onPress={() => setLiked(!liked)}
                >
                  <Text style={[styles.likeIcon, liked && styles.likeIconActive]}>
                    ♥
                  </Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.thumbStrip}
                contentContainerStyle={styles.thumbStripContent}
              >
                {images.map((img, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => setSelectedImage(img)}
                    style={[
                      styles.thumbWrap,
                      selectedImage === img && styles.thumbWrapActive,
                    ]}
                  >
                    <Image source={img} style={styles.thumb} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* RIGHT — INFO */}
            <View style={[styles.infoCol, isWeb && styles.infoColWeb]}>

              {/* CATEGORY TAGS — bấm vào tag để lọc sản phẩm liên quan */}
              <View style={styles.tagRow}>
                {product.cat && (
                  <TouchableOpacity
                    onPress={() => setActiveCategory(product.cat)} // ← thêm
                  >
                    <View style={[
                      styles.tag,
                      styles.tagGreen,
                      activeCategory === product.cat && styles.tagGreenActive, // ← thêm
                    ]}>
                      <Text style={styles.tagTextGreen}>{product.cat}</Text>
                    </View>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => setActiveCategory("all")} // ← bấm reset về all
                >
                  <View style={[
                    styles.tag,
                    styles.tagOrange,
                    activeCategory === "all" && styles.tagOrangeActive, // ← thêm
                  ]}>
                    <Text style={styles.tagTextOrange}>Đà Lạt</Text>
                  </View>
                </TouchableOpacity>
                <View style={[styles.tag, styles.tagRed]}>
                  <Text style={styles.tagTextRed}>Bán chạy</Text>
                </View>
              </View>

              <Text style={[styles.name, isWeb && styles.nameWeb]}>
                {product.name}
              </Text>

              <View style={styles.priceRow}>
                <Text style={[styles.price, isWeb && styles.priceWeb]}>
                  {product.price}
                </Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-25%</Text>
                </View>
              </View>

              <View style={styles.ratingRow}>
                <Text style={styles.stars}>★★★★★</Text>
                <Text style={styles.ratingText}>4.8 · 128 đánh giá</Text>
              </View>

              <View style={styles.infoBox}>
                <InfoRow icon="🌱" text="Sản phẩm tươi sạch từ nông trại" />
                <InfoRow icon="✔" text="Không hóa chất · Thu hoạch mỗi ngày" />
                <InfoRow icon="📦" text="Giao trong 2–4 giờ" />
              </View>

              <View style={styles.dealBox}>
                <Text style={styles.dealIcon}>🔥</Text>
                <View>
                  <Text style={styles.dealTitle}>Ưu đãi hôm nay</Text>
                  <Text style={styles.dealText}>
                    Mua 2 tặng 1 · Freeship đơn từ 150k
                  </Text>
                </View>
              </View>

              <View style={styles.qtySection}>
                <Text style={styles.qtyLabel}>Số lượng</Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={styles.qtyBtnOutline}
                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Text style={styles.qtyBtnOutlineText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyNumber}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyBtnFill}
                    onPress={() => setQuantity(quantity + 1)}
                  >
                    <Text style={styles.qtyBtnFillText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
                <Text style={styles.addBtnText}>Thêm vào giỏ hàng</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.buyBtn} onPress={handleBuyNow}>
                <Text style={styles.buyBtnText}>Mua ngay →</Text>
              </TouchableOpacity>

            </View>
          </View>

          {/* RELATED PRODUCTS */}
          {relatedProducts.length > 0 ? (
            <View style={styles.related}>
              {/* ← hiển thị đang lọc theo category gì */}
              <Text style={styles.relatedTitle}>
                {activeCategory === "all"
                  ? "Sản phẩm liên quan"
                  : `Sản phẩm · ${activeCategory}`}
              </Text>
              <View style={styles.grid}>
                {relatedProducts.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.card, { width: isWeb ? "23%" : "48%" }]}
                    onPress={() =>
                      navigation.push("ProductDetail", { product: item })
                    }
                  >
                    <Image source={item.image} style={styles.cardImg} />
                    <View style={styles.cardBody}>
                      <Text style={styles.cardName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.cardPrice}>{item.price}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            // ← hiển thị khi không có sản phẩm nào khớp
            <View style={styles.related}>
              <Text style={styles.relatedTitle}>Sản phẩm liên quan</Text>
              <Text style={styles.emptyText}>
                Không có sản phẩm nào trong danh mục này.
              </Text>
            </View>
          )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const GREEN = "#1b5e20";
const MID = "#2e7d32";
const LIGHT = "#388e3c";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f1f8e9" },
  scrollContent: { alignItems: "center" },
  centerWrap: { width: "100%", alignSelf: "center" },

  topSection: { flexDirection: "column", backgroundColor: "#fff" },
  topSectionWeb: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 24,
    gap: 32,
    borderBottomWidth: 0.5,
    borderColor: "#e0e0e0",
  },

  imageCol: { backgroundColor: "#fff" },
  imageColWeb: { flex: 1, maxWidth: 480 },
  imageWrap: { position: "relative", backgroundColor: "#fff" },
  mainImage: { width: "100%", aspectRatio: 1, backgroundColor: "#f5f5f5" },

  backBtn: {
    position: "absolute", top: 14, left: 14,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center", justifyContent: "center",
    borderWidth: 0.5, borderColor: "#e0e0e0", zIndex: 10,
  },
  backArrow: { fontSize: 26, color: GREEN, fontWeight: "300", lineHeight: 30, marginLeft: -2 },

  likeBtn: {
    position: "absolute", top: 14, right: 14,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center", justifyContent: "center",
    borderWidth: 0.5, borderColor: "#e0e0e0", zIndex: 10,
  },
  likeIcon: { fontSize: 18, color: "#ccc" },
  likeIconActive: { color: "#e53935" },

  thumbStrip: { backgroundColor: "#fff", borderTopWidth: 0.5, borderColor: "#f1f8e9" },
  thumbStripContent: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  thumbWrap: { borderRadius: 10, borderWidth: 1.5, borderColor: "transparent", overflow: "hidden" },
  thumbWrapActive: { borderColor: MID },
  thumb: { width: 58, height: 58, borderRadius: 9, backgroundColor: "#f5f5f5" },

  infoCol: { padding: 16, backgroundColor: "#f1f8e9" },
  infoColWeb: { flex: 1, backgroundColor: "#fff", padding: 0 },

  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 },
  tag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 0.5 },
  tagGreen: { backgroundColor: "#e8f5e9", borderColor: "#c8e6c9" },
  tagGreenActive: { backgroundColor: "#c8e6c9", borderColor: MID, borderWidth: 1.5 }, // ← thêm
  tagOrange: { backgroundColor: "#fff3e0", borderColor: "#ffe0b2" },
  tagOrangeActive: { backgroundColor: "#ffe0b2", borderColor: "#e65100", borderWidth: 1.5 }, // ← thêm
  tagRed: { backgroundColor: "#fce4ec", borderColor: "#f8bbd0" },
  tagTextGreen: { fontSize: 11, fontWeight: "500", color: MID },
  tagTextOrange: { fontSize: 11, fontWeight: "500", color: "#e65100" },
  tagTextRed: { fontSize: 11, fontWeight: "500", color: "#c62828" },

  name: { fontSize: 18, fontWeight: "600", color: GREEN, lineHeight: 24, marginBottom: 6 },
  nameWeb: { fontSize: 22 },

  priceRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  price: { fontSize: 22, fontWeight: "700", color: "#d32f2f" },
  priceWeb: { fontSize: 26 },
  discountBadge: { backgroundColor: "#ffebee", borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  discountText: { fontSize: 11, fontWeight: "600", color: "#c62828" },

  ratingRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  stars: { fontSize: 13, color: "#f57c00" },
  ratingText: { fontSize: 12, color: "#9e9e9e" },

  infoBox: {
    backgroundColor: "#f9fbe7", borderRadius: 10, padding: 10,
    borderWidth: 0.5, borderColor: "#dcedc8", marginBottom: 10, gap: 4,
  },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  infoIcon: { fontSize: 13, marginTop: 1 },
  infoText: { fontSize: 12, color: "#424242", flex: 1, lineHeight: 18 },

  dealBox: {
    backgroundColor: "#fff8e1", borderRadius: 10, padding: 10,
    borderWidth: 0.5, borderColor: "#ffe082", marginBottom: 14,
    flexDirection: "row", alignItems: "center", gap: 10,
  },
  dealIcon: { fontSize: 20 },
  dealTitle: { fontSize: 12, fontWeight: "600", color: "#e65100" },
  dealText: { fontSize: 12, color: "#bf360c", marginTop: 2 },

  qtySection: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  qtyLabel: { fontSize: 13, fontWeight: "600", color: "#424242" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  qtyBtnOutline: {
    width: 32, height: 32, borderRadius: 10,
    borderWidth: 1.5, borderColor: LIGHT, alignItems: "center", justifyContent: "center",
  },
  qtyBtnOutlineText: { fontSize: 18, color: LIGHT, fontWeight: "500" },
  qtyBtnFill: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: LIGHT, alignItems: "center", justifyContent: "center",
  },
  qtyBtnFillText: { fontSize: 18, color: "#fff", fontWeight: "500" },
  qtyNumber: { fontSize: 15, fontWeight: "600", minWidth: 20, textAlign: "center", color: "#212121" },

  addBtn: { backgroundColor: GREEN, borderRadius: 12, paddingVertical: 15, alignItems: "center", marginBottom: 8 },
  addBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  buyBtn: {
    backgroundColor: "#e8f5e9", borderRadius: 12, paddingVertical: 13,
    alignItems: "center", borderWidth: 1.5, borderColor: "#c8e6c9",
  },
  buyBtnText: { color: GREEN, fontSize: 14, fontWeight: "600" },

  related: { padding: 16 },
  relatedTitle: { fontSize: 14, fontWeight: "600", color: GREEN, marginBottom: 10 },
  emptyText: { fontSize: 13, color: "#9e9e9e", textAlign: "center", paddingVertical: 20 }, // ← thêm
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  card: { backgroundColor: "#fff", borderRadius: 12, overflow: "hidden", borderWidth: 0.5, borderColor: "#e0e0e0", marginBottom: 2 },
  cardImg: { width: "100%", aspectRatio: 1, backgroundColor: "#f5f5f5" },
  cardBody: { padding: 8 },
  cardName: { fontSize: 12, fontWeight: "600", color: GREEN },
  cardPrice: { fontSize: 12, fontWeight: "700", color: "#d32f2f", marginTop: 3 },
});
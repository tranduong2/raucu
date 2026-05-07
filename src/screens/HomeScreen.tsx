import { ScrollView, View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Hero from '../sections/Hero';
import CategoryGrid from '../sections/CategoryGrid';
import ProductSection from '../sections/ProductSection';
import FlashSale from '../sections/FlashSale';
import Footer from '../sections/Footer';
import { CategoryProvider, useCategory } from '@/context/CategoryContext';
import { useProducts } from '@/hooks/useProducts';
import { useUserStore } from '@/store/userStore';
function FeaturedGrid() {
  const navigation = useNavigation<any>();
  const { activeCategory } = useCategory();
  const { products, loading, error } = useProducts(activeCategory);

  if (loading) return (
    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#2e7d32" />
      <Text style={{ color: '#81c784', marginTop: 8 }}>Đang tải sản phẩm...</Text>
    </View>
  );

  if (error) return (
    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
      <Text style={{ color: '#d32f2f' }}>❌ {error}</Text>
      <Text style={{ color: '#9e9e9e', fontSize: 12, marginTop: 4 }}>
        Kiểm tra backend có đang chạy không
      </Text>
    </View>
  );

  return (
    <View style={styles.row}>
      {products.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.imageWrapper}>
            <Image
              source={item.image}
              style={styles.cardImage}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardPrice}>{item.price}</Text>
          <Text style={styles.cardOldPrice}>{item.oldPrice}</Text>
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.btnCart}>
              <Text style={styles.btnCartText}>🛒</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnDetail}
              onPress={() => navigation.navigate('ProductDetail', { product: item })}
            >
              <Text style={styles.btnDetailText}>Chi tiết</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function HomeScreen() {
  const user = useUserStore(state => state.user); // 👈 thêm dòng này
  return (
    <CategoryProvider>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 👇 THÊM ĐOẠN NÀY */}
        <View style={{ padding: 12 }}>
          <Text style={{ color: '#66bb6a', fontSize: 13 }}>
            Xin chào 👋
          </Text>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1b5e20' }}>
            {user?.username || 'Khách'}
          </Text>
          </View>
        <Hero />
        <CategoryGrid />
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⭐ Sản Phẩm Nổi Bật</Text>
          <Text style={styles.sectionSub}>Tươi ngon mỗi ngày từ nông trại</Text>
          <FeaturedGrid />
        </View>
        <View style={styles.section}>
          <ProductSection />
        </View>
        <FlashSale />
        <Footer />
      </ScrollView>
    </CategoryProvider>
  );
}

const styles = StyleSheet.create({
  scroll: { backgroundColor: '#f9fbe7' },
  section: { paddingHorizontal: 12, paddingTop: 20, paddingBottom: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1b5e20', textAlign: 'center' },
  sectionSub: { fontSize: 13, color: '#81c784', textAlign: 'center', marginTop: 4, marginBottom: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '24%', backgroundColor: '#fff', marginBottom: 10, borderRadius: 12, padding: 8, borderWidth: 0.5, borderColor: '#c8e6c9', elevation: 2 },
  imageWrapper: { width: '100%', aspectRatio: 1, borderRadius: 10, overflow: 'hidden', backgroundColor: '#f5f5f5', marginBottom: 6 },
  cardImage: { width: '100%', height: '100%' },
  cardName: { fontSize: 11, fontWeight: 'bold', color: '#1b5e20', textAlign: 'center', marginBottom: 2 },
  cardPrice: { fontSize: 12, fontWeight: 'bold', color: '#d32f2f', textAlign: 'center' },
  cardOldPrice: { fontSize: 10, color: '#bdbdbd', textDecorationLine: 'line-through', marginBottom: 6, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 4, width: '100%' },
  btnCart: { backgroundColor: '#2e7d32', borderRadius: 8, paddingHorizontal: 10, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  btnCartText: { fontSize: 13 },
  btnDetail: { flex: 1, borderWidth: 1, borderColor: '#2e7d32', borderRadius: 8, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  btnDetailText: { color: '#2e7d32', fontSize: 10, fontWeight: 'bold' },
});
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Dimensions, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

const { width } = Dimensions.get('window');

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const BANNERS = [
  {
    id: '1',
    image: 'https://picsum.photos/800/300?random=1',
    title: '🛒 Mua sắm dễ dàng',
    subtitle: 'Rau sạch giao tận nhà mỗi ngày',
    btnText: 'Mua ngay',
    route: 'Home' as keyof RootStackParamList,
    color: '#1b5e20',
  },
  {
    id: '2',
    image: 'https://picsum.photos/800/300?random=2',
    title: '🎁 Khuyến mãi hot',
    subtitle: 'Giảm đến 30% cho đơn hàng đầu tiên',
    btnText: 'Xem ưu đãi',
    route: 'Home' as keyof RootStackParamList,
    color: '#b71c1c',
  },
  {
    id: '3',
    image: 'https://picsum.photos/800/300?random=3',
    title: '⭐ Thành viên VIP',
    subtitle: 'Mua nhiều — tích điểm — nhận quà',
    btnText: 'Tham gia ngay',
    route: 'Home' as keyof RootStackParamList,
    color: '#e65100',
  },
  {
    id: '4',
    image: 'https://picsum.photos/800/300?random=4',
    title: '📦 Theo dõi đơn hàng',
    subtitle: 'Biết ngay đơn hàng đang ở đâu',
    btnText: 'Xem đơn hàng',
    route: 'OrderTracking' as keyof RootStackParamList,
    color: '#1565c0',
  },
];

export default function Banner() {
  const navigation = useNavigation<NavProp>();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
      >
        {BANNERS.map((banner) => (
          <View key={banner.id} style={styles.slide}>
            <Image source={{ uri: banner.image }} style={styles.image} />
            {/* Overlay */}
            <View style={[styles.overlay, { backgroundColor: banner.color + 'cc' }]} />
            {/* Content */}
            <View style={styles.content}>
              <Text style={styles.title}>{banner.title}</Text>
              <Text style={styles.subtitle}>{banner.subtitle}</Text>
              <TouchableOpacity
                style={styles.btn}
                onPress={() => {
                  if (banner.route === 'OrderTracking') {
                    navigation.navigate('OrderTracking', {
                      orderId: '',
                      payMethod: 'cod',
                      totalAmount: 0,
                    });
                  } else {
                    navigation.navigate(banner.route as any);
                  }
                }}
              >
                <Text style={styles.btnText}>{banner.btnText}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Dots */}
      <View style={styles.dots}>
        {BANNERS.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  slide: {
    width: width - 32,
    height: 180,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#ffffffcc',
    marginBottom: 14,
  },
  btn: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  btnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1b5e20',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#c8e6c9',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#2e7d32',
  },
});
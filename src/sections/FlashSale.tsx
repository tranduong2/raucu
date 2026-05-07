import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function FlashSale() {
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <View style={styles.left}>
          <View style={styles.iconBox}>
            <Text style={{ fontSize: 22 }}>⚡</Text>
          </View>
          <View style={styles.texts}>
            <Text style={styles.title}>Flash Sale 🔥</Text>
            <Text style={styles.desc}>Giảm đến 30% cho đơn đầu tiên — Chỉ hôm nay!</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>Mua Ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 16, paddingVertical: 12 },
  container: {
    backgroundColor: '#2e7d32', borderRadius: 18,
    padding: 18, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: '#1b5e20',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconBox: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  texts: { flex: 1 },
  title: { fontSize: 17, fontWeight: '800', color: '#fff' },
  desc: { fontSize: 12, color: '#a5d6a7', marginTop: 3 },
  btn: {
    backgroundColor: '#fff', borderRadius: 10,
    paddingVertical: 10, paddingHorizontal: 16,
  },
  btnText: { color: '#2e7d32', fontWeight: '700', fontSize: 13 },
});
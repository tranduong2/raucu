import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useCategory } from '@/context/CategoryContext';

const categories = [
  { id: 'all',      label: 'Tất cả', emoji: '🛒' },
  { id: 'leaf',     label: 'Rau lá', emoji: '🥬' },
  { id: 'root',     label: 'Củ',     emoji: '🥕' },
  { id: 'fruit',    label: 'Quả',    emoji: '🍅' },
  { id: 'mushroom', label: 'Nấm',    emoji: '🍄' },
  { id: "herb",     label: "Rau thơm", emoji: "🌱" },  // ← mới
];

export default function CategoryGrid() {
  const { activeCategory, setActiveCategory } = useCategory();

  return (
    <View style={styles.container}>

      {/* TIÊU ĐỀ */}
      <View style={styles.headerRow}>
        <View style={styles.titleLine} />
        <Text style={styles.title}>Danh Mục</Text>
        <View style={styles.titleLine} />
      </View>

      {/* GRID 5 CỘT */}
      <View style={styles.grid}>
        {categories.map(cat => {
          const isActive = activeCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={styles.cell}
              onPress={() => setActiveCategory(cat.id)}
              activeOpacity={0.75}
            >
              {/* ICON BOX */}
              <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
                <Text style={styles.emoji}>{cat.emoji}</Text>
                {/* DOT INDICATOR */}
                {isActive && <View style={styles.dot} />}
              </View>

              {/* LABEL */}
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {cat.label}
              </Text>

              {/* UNDERLINE ACTIVE */}
              {isActive && <View style={styles.underline} />}
            </TouchableOpacity>
          );
        })}
      </View>

    </View>
  );
}

const GREEN      = '#1b5e20';
const MID        = '#2e7d32';
const LIGHT      = '#388e3c';
const BG_ACTIVE  = '#e8f5e9';
const BG_PAGE    = '#f1f8e9';

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 14,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderWidth: 0.5,
    borderColor: '#dcedc8',
    elevation: 2,
    shadowColor: '#2e7d32',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  // TIÊU ĐỀ có 2 đường kẻ 2 bên
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingHorizontal: 8,
    gap: 8,
  },
  titleLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#dcedc8',
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: MID,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // GRID
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
  },

  cell: {
    alignItems: 'center',
    width: 60,
    gap: 4,
  },

  // ICON BOX
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 15,
    backgroundColor: BG_PAGE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#dcedc8',
    position: 'relative',
  },
  iconBoxActive: {
    backgroundColor: BG_ACTIVE,
    borderColor: LIGHT,
    borderWidth: 2,
  },
  emoji: {
    fontSize: 26,
  },

  // DOT nhỏ góc trên phải khi active
  dot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: LIGHT,
    borderWidth: 1.5,
    borderColor: '#fff',
  },

  // LABEL
  label: {
    fontSize: 11,
    color: '#9e9e9e',
    fontWeight: '500',
    textAlign: 'center',
  },
  labelActive: {
    color: MID,
    fontWeight: '700',
  },

  // UNDERLINE dưới label khi active
  underline: {
    width: 20,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: LIGHT,
  },
});
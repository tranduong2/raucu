// OrderTrackingScreen.tsx
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  Easing,
  StatusBar,
  Platform,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";

//  Import từ types/index.ts
import { RootStackParamList } from "@/types";

type OrderTrackingNavProp = NativeStackNavigationProp<RootStackParamList, "OrderTracking">;
type OrderTrackingRouteProp = RouteProp<RootStackParamList, "OrderTracking">;

// ─── Types ───────────────────────────────────────────────────────
type TrackingStatus =
  | "confirmed"
  | "preparing"
  | "picked_up"
  | "on_the_way"
  | "arrived"
  | "delivered";

interface TrackingStep {
  key: TrackingStatus;
  label: string;
  sublabel: string;
  icon: string;
  time?: string;
}

// ─── Data ────────────────────────────────────────────────────────
const TRACKING_STEPS: TrackingStep[] = [
  {
    key: "confirmed",
    label: "Đơn hàng xác nhận",
    sublabel: "Cửa hàng đã nhận đơn của bạn",
    icon: "",
    time: "08:32",
  },
  {
    key: "preparing",
    label: "Đang chuẩn bị hàng",
    sublabel: "Nhân viên đang đóng gói sản phẩm",
    icon: "",
    time: "08:45",
  },
  {
    key: "picked_up",
    label: "Shipper đã lấy hàng",
    sublabel: "Shipper: Trần Minh Khoa • 0912 xxx xxx",
    icon: "",
    time: "09:10",
  },
  {
    key: "on_the_way",
    label: "Đang trên đường giao",
    sublabel: "Đơn hàng đang di chuyển đến bạn",
    icon: "",
  },
  {
    key: "arrived",
    label: "Shipper đã đến nơi",
    sublabel: "Shipper đang ở gần địa chỉ của bạn",
    icon: "",
  },
  {
    key: "delivered",
    label: "Giao hàng thành công",
    sublabel: "Cảm ơn bạn đã mua hàng!",
    icon: "",
  },
];

const CURRENT_STATUS: TrackingStatus = "on_the_way";

const STATUS_INDEX: Record<TrackingStatus, number> = {
  confirmed: 0,
  preparing: 1,
  picked_up: 2,
  on_the_way: 3,
  arrived: 4,
  delivered: 5,
};

export default function OrderTrackingScreen() {
  // ✅ Typed navigation + route
  const navigation = useNavigation<OrderTrackingNavProp>();
  const route = useRoute<OrderTrackingRouteProp>();

  const { orderId, payMethod, totalAmount } = route.params;
  const isCOD = payMethod === "cod";
  const currentIndex = STATUS_INDEX[CURRENT_STATUS];

  // ── Animations ──────────────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotAnims = useRef(TRACKING_STEPS.map(() => new Animated.Value(0))).current;
  const lineAnims = useRef(
    TRACKING_STEPS.slice(0, -1).map(() => new Animated.Value(0))
  ).current;
  const truckAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 400, useNativeDriver: true,
        easing: Easing.out(Easing.quad),
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 400, useNativeDriver: true,
        easing: Easing.out(Easing.quad),
      }),
    ]).start();

    const stepSequence = TRACKING_STEPS.map((_, i) => {
      const animations: Animated.CompositeAnimation[] = [
        Animated.timing(dotAnims[i], {
          toValue: 1, duration: 300, useNativeDriver: true,
          easing: Easing.out(Easing.back(1.4)),
          delay: i * 120,
        }),
      ];
      if (i < TRACKING_STEPS.length - 1 && i <= currentIndex) {
        animations.push(
          Animated.timing(lineAnims[i], {
            toValue: 1, duration: 400, useNativeDriver: false,
            delay: i * 120 + 200,
          })
        );
      }
      return animations;
    }).flat();

    Animated.stagger(60, stepSequence).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(truckAnim, { toValue: -4, duration: 300, useNativeDriver: true }),
        Animated.timing(truckAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.22, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={GREEN_DARK} />

      {/* ── HEADER ─────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate("Home")}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Theo dõi đơn hàng</Text>
          <Text style={styles.headerSub}>#{orderId.slice(-10)}</Text>
        </View>
        <TouchableOpacity style={styles.helpBtn}>
          <Text style={styles.helpText}>Hỗ trợ</Text>
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* ── HERO STATUS CARD ─────────────────────────────── */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Animated.Text style={[styles.heroIcon, { transform: [{ translateY: truckAnim }] }]}>
              {CURRENT_STATUS === "on_the_way" ? "🛵" :
               CURRENT_STATUS === "delivered" ? "🎉" :
               CURRENT_STATUS === "arrived" ? "🏠" : "📦"}
            </Animated.Text>
            <View style={styles.heroTextCol}>
              <Text style={styles.heroStatus}>{TRACKING_STEPS[currentIndex].label}</Text>
              <Text style={styles.heroSub}>{TRACKING_STEPS[currentIndex].sublabel}</Text>
            </View>
          </View>

          <View style={styles.etaRow}>
            <View style={styles.etaBadge}>
              <Text style={styles.etaIcon}>⏱</Text>
              <Text style={styles.etaText}>Dự kiến giao: <Text style={styles.etaHighlight}>15–25 phút</Text></Text>
            </View>
            <View style={styles.etaBadge}>
              <Text style={styles.etaIcon}>{isCOD ? "" : "M"}</Text>
              <Text style={styles.etaText}>{isCOD ? "COD" : "MoMo"}</Text>
            </View>
          </View>

          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${Math.round(((currentIndex + 1) / TRACKING_STEPS.length) * 100)}%` }]} />
          </View>
          <Text style={styles.progressLabel}>Bước {currentIndex + 1} / {TRACKING_STEPS.length}</Text>
        </View>

        {/* ── MAP PLACEHOLDER ──────────────────────────────── */}
        <View style={styles.mapCard}>
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapEmoji}></Text>
            <Text style={styles.mapLabel}>Bản đồ theo dõi thời gian thực</Text>
            <Text style={styles.mapSub}>Tích hợp react-native-maps{"\n"}để hiển thị vị trí shipper</Text>
          </View>

          <View style={styles.shipperCard}>
            <View style={styles.shipperAvatar}>
              <Text style={{ fontSize: 22 }}></Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.shipperName}>Trần Minh Khoa</Text>
              <View style={styles.shipperRatingRow}>
                <Text style={styles.starIcon}>★</Text>
                <Text style={styles.shipperRating}>4.9</Text>
                <Text style={styles.shipperDot}>•</Text>
                <Text style={styles.shipperLabel}>Shipper</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Text style={styles.callIcon}></Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.chatBtn}>
              <Text style={styles.chatIcon}></Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── TRACKING TIMELINE ────────────────────────────── */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Lịch sử vận chuyển</Text>

          {TRACKING_STEPS.map((step, i) => {
            const isDone = i < currentIndex;
            const isActive = i === currentIndex;
            const isPending = i > currentIndex;

            return (
              <View key={step.key} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  {i > 0 && (
                    <Animated.View
                      style={[
                        styles.lineSegment,
                        {
                          backgroundColor: lineAnims[i - 1].interpolate({
                            inputRange: [0, 1],
                            outputRange: ["#e0e0e0", GREEN],
                          }),
                        },
                        isPending && { backgroundColor: "#e8e8e8" },
                      ]}
                    />
                  )}

                  <Animated.View
                    style={[
                      styles.dot,
                      isDone && styles.dotDone,
                      isActive && styles.dotActive,
                      isPending && styles.dotPending,
                      { transform: [{ scale: dotAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }] },
                    ]}
                  >
                    {isDone ? (
                      <Text style={styles.dotCheck}>✓</Text>
                    ) : isActive ? (
                      <Animated.View style={[styles.dotInner, { transform: [{ scale: pulseAnim }] }]} />
                    ) : null}
                  </Animated.View>

                  {i < TRACKING_STEPS.length - 1 && (
                    <Animated.View
                      style={[styles.lineSegment, { backgroundColor: i < currentIndex ? GREEN : "#e8e8e8" }]}
                    />
                  )}
                </View>

                <View style={[styles.timelineContent, i === TRACKING_STEPS.length - 1 && { paddingBottom: 0 }]}>
                  <View style={styles.timelineTextRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.stepLabel, isDone && styles.stepLabelDone, isActive && styles.stepLabelActive, isPending && styles.stepLabelPending]}>
                        {step.icon} {step.label}
                      </Text>
                      <Text style={[styles.stepSublabel, isPending && { color: "#ccc" }]}>
                        {step.sublabel}
                      </Text>
                    </View>
                    {step.time && (
                      <Text style={[styles.stepTime, isPending && { color: "#ddd" }]}>{step.time}</Text>
                    )}
                    {isActive && !step.time && (
                      <View style={styles.liveBadge}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveText}>LIVE</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* ── ĐỊA CHỈ GIAO ─────────────────────────────────── */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={[styles.infoIconBox, { backgroundColor: "#e8f5e9" }]}>
              <Text>📍</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Địa chỉ giao hàng</Text>
              <Text style={styles.infoValue}>123 Đường Trần Phú, P.4, Đà Lạt</Text>
              <Text style={styles.infoSub}>Nguyễn Văn A • 0901 234 567</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <View style={[styles.infoIconBox, { backgroundColor: "#fff3e0" }]}>
              <Text>{isCOD ? "💵" : "📱"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Thanh toán</Text>
              <Text style={styles.infoValue}>
                {isCOD ? "Tiền mặt khi nhận hàng (COD)" : "Ví MoMo"}
              </Text>
              <Text style={[styles.infoSub, isCOD && { color: "#e65100" }]}>
                {isCOD
                  ? `Chuẩn bị ${totalAmount.toLocaleString("vi-VN")}đ khi nhận`
                  : "Đã thanh toán"}
              </Text>
            </View>
          </View>
        </View>
      </Animated.ScrollView>

      {/* ── STICKY BOTTOM ─────────────────────────────────────── */}
      <View style={styles.stickyBottom}>
        <TouchableOpacity style={styles.cancelOrderBtn} onPress={() => navigation.navigate("Home")}>
          <Text style={styles.cancelOrderText}>🏠 Về trang chủ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.supportBtn}>
          <Text style={styles.supportText}>📞 Liên hệ hỗ trợ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const GREEN_DARK = "#1b5e20";
const GREEN = "#2e7d32";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f3f4f6" },
  header: {
    backgroundColor: GREEN_DARK, flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  },
  backIcon: { color: "#fff", fontSize: 26, lineHeight: 30 },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
  headerSub: { color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 1 },
  helpBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 20,
  },
  helpText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  heroCard: {
    backgroundColor: GREEN_DARK, paddingHorizontal: 16, paddingBottom: 20,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 },
  heroIcon: { fontSize: 44 },
  heroTextCol: { flex: 1 },
  heroStatus: { color: "#fff", fontSize: 17, fontWeight: "700", lineHeight: 22 },
  heroSub: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 3 },
  etaRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  etaBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
  },
  etaIcon: { fontSize: 13 },
  etaText: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  etaHighlight: { color: "#a5d6a7", fontWeight: "700" },
  progressBg: { height: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: "#69f0ae", borderRadius: 3 },
  progressLabel: { color: "rgba(255,255,255,0.5)", fontSize: 11, textAlign: "right", marginTop: 5 },
  mapCard: {
    marginHorizontal: 16, marginTop: 16, borderRadius: 16, overflow: "hidden",
    backgroundColor: "#fff",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  mapPlaceholder: { height: 180, backgroundColor: "#e8f5e9", alignItems: "center", justifyContent: "center" },
  mapEmoji: { fontSize: 48, marginBottom: 8 },
  mapLabel: { fontSize: 14, fontWeight: "600", color: GREEN, marginBottom: 4 },
  mapSub: { fontSize: 11, color: "#888", textAlign: "center", lineHeight: 16 },
  shipperCard: {
    flexDirection: "row", alignItems: "center",
    padding: 12, gap: 10, borderTopWidth: 0.5, borderColor: "#f0f0f0",
  },
  shipperAvatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: "#e8f5e9", alignItems: "center", justifyContent: "center",
  },
  shipperName: { fontSize: 13, fontWeight: "700", color: "#1a1a1a" },
  shipperRatingRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  starIcon: { color: "#f9a825", fontSize: 12 },
  shipperRating: { fontSize: 12, fontWeight: "600", color: "#555" },
  shipperDot: { color: "#ccc", fontSize: 10 },
  shipperLabel: { fontSize: 12, color: "#888" },
  callBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "#e8f5e9", alignItems: "center", justifyContent: "center",
  },
  callIcon: { fontSize: 18 },
  chatBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "#e3f2fd", alignItems: "center", justifyContent: "center",
  },
  chatIcon: { fontSize: 18 },
  timelineCard: {
    backgroundColor: "#fff", marginHorizontal: 16, marginTop: 16,
    borderRadius: 16, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  timelineTitle: { fontSize: 14, fontWeight: "700", color: "#1a1a1a", marginBottom: 16 },
  timelineRow: { flexDirection: "row" },
  timelineLeft: { width: 28, alignItems: "center" },
  lineSegment: { width: 2, flex: 1, minHeight: 12, borderRadius: 1 },
  dot: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: "#e8e8e8",
    alignItems: "center", justifyContent: "center", zIndex: 1,
  },
  dotDone: { backgroundColor: GREEN },
  dotActive: { backgroundColor: GREEN, borderWidth: 2.5, borderColor: "#a5d6a7" },
  dotPending: { backgroundColor: "#ebebeb" },
  dotCheck: { color: "#fff", fontSize: 11, fontWeight: "800" },
  dotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#fff" },
  timelineContent: { flex: 1, paddingLeft: 12, paddingBottom: 20 },
  timelineTextRow: { flexDirection: "row", alignItems: "flex-start" },
  stepLabel: { fontSize: 13, fontWeight: "600", color: "#1a1a1a", lineHeight: 18 },
  stepLabelDone: { color: GREEN },
  stepLabelActive: { color: GREEN_DARK, fontWeight: "700" },
  stepLabelPending: { color: "#bbb" },
  stepSublabel: { fontSize: 11, color: "#888", marginTop: 2, lineHeight: 16 },
  stepTime: { fontSize: 11, color: "#aaa", marginLeft: 8, marginTop: 2 },
  liveBadge: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#ffebee", paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: 10, gap: 4, marginLeft: 8, marginTop: 2,
  },
  liveDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#e53935" },
  liveText: { fontSize: 9, color: "#e53935", fontWeight: "800" },
  infoCard: {
    backgroundColor: "#fff", marginHorizontal: 16, marginTop: 14,
    borderRadius: 16, overflow: "hidden",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  infoRow: { flexDirection: "row", alignItems: "flex-start", padding: 14, gap: 12 },
  infoIconBox: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  infoLabel: { fontSize: 11, color: "#aaa", marginBottom: 3 },
  infoValue: { fontSize: 13, fontWeight: "600", color: "#1a1a1a" },
  infoSub: { fontSize: 11, color: "#888", marginTop: 2 },
  infoDivider: { height: 0.5, backgroundColor: "#f5f5f5", marginHorizontal: 14 },
  stickyBottom: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#fff", flexDirection: "row", gap: 10,
    paddingHorizontal: 16, paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 30 : 16,
    borderTopWidth: 0.5, borderColor: "#eee",
    shadowColor: "#000", shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 8,
  },
  cancelOrderBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    borderWidth: 1.5, borderColor: "#e0e0e0", alignItems: "center",
  },
  cancelOrderText: { fontSize: 13, color: "#555", fontWeight: "600" },
  supportBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    backgroundColor: GREEN_DARK, alignItems: "center",
  },
  supportText: { fontSize: 13, color: "#fff", fontWeight: "600" },
});
// PaymentScreen.tsx — Hỗ trợ COD + MoMo
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  NativeModules,
  NativeEventEmitter,
  Animated,
  Easing,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { useCartStore } from "@/store/cartStore";
import RNMomosdk from "react-native-momosdk";
import { MoMoRequestData } from "@/types/momo";

// ✅ Import từ types/index.ts — không định nghĩa lại
import { RootStackParamList } from "@/types";

type PaymentNavProp = NativeStackNavigationProp<RootStackParamList, "Payment">;
type PaymentRouteProp = RouteProp<RootStackParamList, "Payment">;

// ============================
// ⚙️ CẤU HÌNH MOMO
// ============================
const MOMO_CONFIG = {
  merchantName: "TEN_CUA_HANG_CUA_BAN",
  merchantCode: "MERCHANT_CODE_CUA_BAN",
  merchantNameLabel: "Nhà cung cấp",
  appScheme: "YOUR_APP_SCHEME",
  environment: "0", // "0" = SANDBOX, "1" = PRODUCTION
};

const STEPS = ["Giỏ hàng", "Xác nhận", "Thanh toán", "Hoàn tất"];
type PayMethod = "cod" | "bank";

export default function PaymentScreen() {
  const navigation = useNavigation<PaymentNavProp>();
  const route = useRoute<PaymentRouteProp>();

  const payMethod: PayMethod = route.params?.payMethod ?? "cod";
  const isCOD = payMethod === "cod";

  const { clearCart, getTotalPrice, items } = useCartStore();
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const totalAmount = getTotalPrice();
  const orderId = `ORDER_${Date.now()}`;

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

    if (!isCOD) {
      const RNMomosdkModule = NativeModules.RNMomosdk;
      const emitter = new NativeEventEmitter(RNMomosdkModule);
      const sub = emitter.addListener(
        "RCTMoMoNoficationCenterRequestTokenReceived",
        async (response) => {
          setLoading(false);
          if (response?.status === 0) {
            await verifyMomoWithServer(response.data, response.phonenumber);
          } else {
            Alert.alert("Thanh toán thất bại", response?.message || "Đã có lỗi xảy ra.");
          }
        }
      );
      return () => sub.remove();
    }
  }, []);

  const verifyMomoWithServer = async (momoToken: string, phone: string) => {
    try {
      const res = await fetch("https://YOUR_BACKEND.com/api/momo/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ momoToken, phone, orderId, amount: totalAmount }),
      });
      const data = await res.json();
      // ✅ chuyển luôn (không phụ thuộc backend)
navigation.navigate("OrderTracking", {
  orderId,
  payMethod,
  totalAmount,
});

if (data.success) {
  clearCart();
} else {
  console.log("Verify thất bại:", data);
} 
    } catch {
      Alert.alert("Lỗi kết nối", "Không thể kết nối đến máy chủ.");
    }
  };

  const handleMoMoPayment = async () => {
    pressAnim();
    setLoading(true);
    try {
      const requestData: MoMoRequestData = {
        environment: MOMO_CONFIG.environment,
        action: "gettoken",
        merchantname: MOMO_CONFIG.merchantName,
        merchantcode: MOMO_CONFIG.merchantCode,
        merchantnamelabel: MOMO_CONFIG.merchantNameLabel,
        description: `Thanh toán đơn hàng #${orderId}`,
        amount: totalAmount,
        orderId,
        orderLabel: "Mã đơn hàng",
        fee: 0,
        ...(Platform.OS === "ios" && { appScheme: MOMO_CONFIG.appScheme }),
      };

      if (Platform.OS === "android") {
        const result = await RNMomosdk.requestPayment(requestData);
        if (result?.status === 0) {
  // ✅ chuyển ngay khi thanh toán thành công
  navigation.navigate("OrderTracking", {
    orderId,
    payMethod,
    totalAmount,
  });

  // verify chạy nền
  verifyMomoWithServer(result.data, result.phonenumber);
} else {
          setLoading(false);
          Alert.alert("Thanh toán thất bại", result?.message || "Đã có lỗi.");
        }
      } else {
        RNMomosdk.requestPayment(requestData);
      }
    } catch {
      setLoading(false);
      Alert.alert("Lỗi", "Không mở được ứng dụng MoMo.");
    }
  };

const handleCODConfirm = async () => {
  pressAnim();

  // ✅ chuyển màn ngay (KHÔNG chờ API)
  navigation.navigate("OrderTracking", {
    orderId,
    payMethod,
    totalAmount,
  });

  try {
    await fetch("https://YOUR_BACKEND.com/api/orders/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        items,
        totalAmount,
        payMethod: "cod",
      }),
    });

    clearCart();
  } catch (err) {
    console.log("API lỗi:", err);
  }
};

  const pressAnim = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  const accentColor = isCOD ? GREEN : MOMO_COLOR;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} disabled={loading}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Xác nhận thanh toán</Text>
        <View style={{ width: 38 }} />
      </View>

      <View style={styles.stepRow}>
        {STEPS.map((s, i) => {
          const active = i === 2;
          const done = i < 2;
          return (
            <React.Fragment key={s}>
              <View style={styles.stepItem}>
                <View style={[styles.stepDot, done && styles.stepDotDone, active && { backgroundColor: accentColor, borderColor: accentColor }]}>
                  {done
                    ? <Text style={styles.stepCheck}>✓</Text>
                    : <Text style={[styles.stepNum, active && styles.stepNumActive]}>{i + 1}</Text>
                  }
                </View>
                <Text style={[styles.stepLabel, done && styles.stepLabelDone, active && { color: accentColor, fontWeight: "600" }]}>
                  {s}
                </Text>
              </View>
              {i < STEPS.length - 1 && (
                <View style={[styles.stepLine, done && styles.stepLineDone]} />
              )}
            </React.Fragment>
          );
        })}
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.orderIdRow}>
          <View style={styles.orderIdBadge}>
            <Text>🧾</Text>
            <Text style={styles.orderIdText}>
              Mã đơn: <Text style={styles.orderIdVal}>{orderId.slice(-10)}</Text>
            </Text>
          </View>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Chờ xác nhận</Text>
          </View>
        </View>

        <SectionCard title="Sản phẩm" icon="🛍️">
          {items.map((item, idx) => (
            <View key={item.id} style={[styles.productRow, idx < items.length - 1 && styles.productBorder]}>
              <View style={styles.productThumb}>
                <Text style={{ fontSize: 22 }}>🥬</Text>
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.productQty}>x{item.qty}</Text>
              </View>
              <Text style={styles.productPrice}>
                {(item.price * item.qty).toLocaleString("vi-VN")}đ
              </Text>
            </View>
          ))}
        </SectionCard>

        <SectionCard title="Phương thức thanh toán" icon="💳">
          <View style={styles.payMethodRow}>
            <View style={[styles.methodIconBox, { backgroundColor: isCOD ? "#e8f5e9" : "#fce4f3" }]}>
              {isCOD
                ? <Text style={{ fontSize: 22 }}>💵</Text>
                : <Text style={{ fontSize: 16, color: MOMO_COLOR, fontWeight: "700" }}>M</Text>
              }
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.payMethodTitle}>{isCOD ? "Tiền mặt (COD)" : "Ví MoMo"}</Text>
              <Text style={styles.payMethodSub}>{isCOD ? "Thanh toán khi nhận hàng" : "Thanh toán qua ứng dụng MoMo"}</Text>
            </View>
            <View style={[styles.payMethodCheck, { backgroundColor: accentColor }]}>
              <Text style={styles.payMethodCheckText}>✓</Text>
            </View>
          </View>
        </SectionCard>

        <SectionCard title="Chi tiết thanh toán" icon="📊">
          <PriceRow label="Tạm tính" value={`${totalAmount.toLocaleString("vi-VN")}đ`} />
          <PriceRow label="Phí vận chuyển" value="Miễn phí" valueColor={GREEN} />
          <View style={styles.priceDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng cộng</Text>
            <View>
              <Text style={[styles.totalAmount, { color: accentColor }]}>
                {totalAmount.toLocaleString("vi-VN")}đ
              </Text>
              <Text style={styles.totalVat}>Đã bao gồm VAT</Text>
            </View>
          </View>
        </SectionCard>

        <SectionCard title={isCOD ? "Lưu ý khi nhận hàng" : "Lưu ý"} icon={isCOD ? "📦" : "💬"}>
          <View style={styles.noteBox}>
            {isCOD ? (
              <Text style={styles.noteText}>
                {"• Vui lòng chuẩn bị đúng số tiền khi nhận hàng\n"}
                {"• Kiểm tra hàng trước khi thanh toán cho shipper\n"}
                {"• Giao hàng dự kiến trong 3–4 ngày làm việc\n"}
                {"• Hỗ trợ: 1900 xxxx nếu có vấn đề"}
              </Text>
            ) : (
              <Text style={styles.noteText}>
                {"• Bạn sẽ được chuyển sang app MoMo để thanh toán\n"}
                {"• Đơn hàng xác nhận sau khi thanh toán thành công\n"}
                {"• Hỗ trợ: 1900 xxxx nếu có vấn đề"}
              </Text>
            )}
          </View>
        </SectionCard>
      </Animated.ScrollView>

      <View style={styles.stickyFooter}>
        <View style={styles.footerTotal}>
          <Text style={styles.footerTotalLabel}>Tổng thanh toán</Text>
          <Text style={[styles.footerTotalValue, { color: accentColor }]}>
            {totalAmount.toLocaleString("vi-VN")}đ
          </Text>
        </View>

        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={[styles.payBtn, { backgroundColor: accentColor }, loading && styles.payBtnDisabled]}
            onPress={isCOD ? handleCODConfirm : handleMoMoPayment}
            disabled={loading}
            activeOpacity={0.88}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : isCOD ? (
              <>
                <Text style={styles.payBtnEmoji}>💵</Text>
                <Text style={styles.payBtnText}>Xác nhận đặt hàng (COD)</Text>
                <Text style={styles.payBtnArrow}>→</Text>
              </>
            ) : (
              <>
                <View style={styles.payBtnMomoIcon}>
                  <Text style={{ color: MOMO_COLOR, fontWeight: "700", fontSize: 13 }}>M</Text>
                </View>
                <Text style={styles.payBtnText}>Thanh toán qua MoMo</Text>
                <Text style={styles.payBtnArrow}>→</Text>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>

        {isCOD && (
          <View style={styles.codHintRow}>
            <Text style={styles.codHint}>🔒 Bạn chỉ trả tiền khi nhận được hàng</Text>
          </View>
        )}

        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} disabled={loading}>
          <Text style={styles.cancelText}>← Quay lại chỉnh sửa</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionCardHeader}>
        <Text style={styles.sectionCardIcon}>{icon}</Text>
        <Text style={styles.sectionCardTitle}>{title}</Text>
      </View>
      <View style={styles.sectionCardBody}>{children}</View>
    </View>
  );
}

function PriceRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.priceRow}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={[styles.priceValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

const MOMO_COLOR = "#a50064";
const GREEN = "#2e7d32";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f5f5f7" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 0.5, borderColor: "#e8e8e8",
  },
  backBtn: {
    width: 38, height: 38, alignItems: "center", justifyContent: "center",
    backgroundColor: "#f5f5f5", borderRadius: 19,
  },
  backIcon: { fontSize: 26, color: "#333", lineHeight: 30 },
  headerTitle: { fontSize: 16, fontWeight: "700", color: "#1a1a1a" },
  stepRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 0.5, borderColor: "#f0f0f0",
  },
  stepItem: { alignItems: "center", gap: 4 },
  stepDot: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: "#f0f0f0", alignItems: "center", justifyContent: "center",
    borderWidth: 1.5, borderColor: "#e0e0e0",
  },
  stepDotDone: { backgroundColor: GREEN, borderColor: GREEN },
  stepCheck: { color: "#fff", fontSize: 12, fontWeight: "700" },
  stepNum: { fontSize: 11, color: "#aaa", fontWeight: "600" },
  stepNumActive: { color: "#fff" },
  stepLabel: { fontSize: 10, color: "#bbb", marginTop: 2 },
  stepLabelDone: { color: GREEN },
  stepLine: { flex: 1, height: 2, backgroundColor: "#e8e8e8", marginBottom: 14 },
  stepLineDone: { backgroundColor: GREEN },
  orderIdRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4,
  },
  orderIdBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  orderIdText: { fontSize: 12, color: "#888" },
  orderIdVal: { color: "#333", fontWeight: "600" },
  statusBadge: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff8e1", paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, gap: 5, borderWidth: 1, borderColor: "#ffe082",
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#f9a825" },
  statusText: { fontSize: 11, color: "#f57f17", fontWeight: "600" },
  sectionCard: {
    backgroundColor: "#fff", marginHorizontal: 16, marginTop: 12,
    borderRadius: 14, overflow: "hidden",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  sectionCardHeader: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10,
    borderBottomWidth: 0.5, borderColor: "#f5f5f5",
  },
  sectionCardIcon: { fontSize: 15 },
  sectionCardTitle: { fontSize: 13, fontWeight: "700", color: "#1a1a1a" },
  sectionCardBody: { paddingHorizontal: 14, paddingVertical: 12 },
  productRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  productBorder: { borderBottomWidth: 0.5, borderColor: "#f5f5f5" },
  productThumb: {
    width: 52, height: 52, borderRadius: 10,
    backgroundColor: "#f1f8e9", alignItems: "center", justifyContent: "center",
  },
  productInfo: { flex: 1 },
  productName: { fontSize: 13, fontWeight: "600", color: "#1a1a1a", lineHeight: 18 },
  productQty: { fontSize: 12, color: "#aaa", marginTop: 3 },
  productPrice: { fontSize: 13, fontWeight: "700", color: "#1a1a1a" },
  payMethodRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  methodIconBox: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: "center", justifyContent: "center",
  },
  payMethodTitle: { fontSize: 13, fontWeight: "700", color: "#1a1a1a" },
  payMethodSub: { fontSize: 11, color: "#aaa", marginTop: 2 },
  payMethodCheck: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: "center", justifyContent: "center", marginLeft: "auto",
  },
  payMethodCheckText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  priceRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  priceLabel: { fontSize: 13, color: "#888" },
  priceValue: { fontSize: 13, color: "#1a1a1a", fontWeight: "500" },
  priceDivider: { height: 0.5, backgroundColor: "#f0f0f0", marginVertical: 10 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  totalLabel: { fontSize: 14, fontWeight: "700", color: "#1a1a1a" },
  totalAmount: { fontSize: 22, fontWeight: "800", textAlign: "right" },
  totalVat: { fontSize: 10, color: "#bbb", textAlign: "right", marginTop: 2 },
  noteBox: {
    backgroundColor: "#fffde7", borderRadius: 10, padding: 12,
    borderWidth: 0.5, borderColor: "#fff9c4",
  },
  noteText: { fontSize: 12, color: "#827717", lineHeight: 20 },
  stickyFooter: {
    backgroundColor: "#fff", paddingHorizontal: 16, paddingTop: 14,
    paddingBottom: Platform.OS === "ios" ? 28 : 16,
    borderTopWidth: 0.5, borderColor: "#eee",
    shadowColor: "#000", shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 8,
  },
  footerTotal: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 12,
  },
  footerTotalLabel: { fontSize: 13, color: "#888" },
  footerTotalValue: { fontSize: 18, fontWeight: "800" },
  payBtn: {
    borderRadius: 14, paddingVertical: 16,
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 10, marginBottom: 10,
  },
  payBtnDisabled: { opacity: 0.6 },
  payBtnMomoIcon: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
  },
  payBtnEmoji: { fontSize: 18 },
  payBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  payBtnArrow: { color: "rgba(255,255,255,0.7)", fontSize: 18 },
  codHintRow: { alignItems: "center", marginBottom: 8 },
  codHint: { fontSize: 12, color: GREEN, fontWeight: "500" },
  cancelBtn: { alignItems: "center", paddingVertical: 6 },
  cancelText: { fontSize: 13, color: "#aaa" },
});
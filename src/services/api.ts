const BASE_URL = "http://192.168.1.9:3000";

// ─── Products ───────────────────────────────────────────
export const getProducts = async () => {
  const res = await fetch(`${BASE_URL}/products`);
  if (!res.ok) throw new Error("Lỗi khi tải danh sách sản phẩm");
  return res.json();
};

export const getProductById = async (id: string) => {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  if (!res.ok) throw new Error("Không tìm thấy sản phẩm");
  return res.json();
};

export const getProductsByCategory = async (cat: string) => {
  const res = await fetch(`${BASE_URL}/products/cat/${cat}`);
  if (!res.ok) throw new Error("Lỗi khi tải danh mục");
  return res.json();
};

// ─── Auth ────────────────────────────────────────────────
export const login = async (email: string, password: string) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error("Sai email hoặc mật khẩu");
  return res.json(); // trả về { token, user }
};

export const register = async (name: string, email: string, password: string) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) throw new Error("Đăng ký thất bại");
  return res.json();
};

// ─── Cart / Orders ───────────────────────────────────────
export const placeOrder = async (token: string, items: { productId: string; quantity: number }[]) => {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw new Error("Đặt hàng thất bại");
  return res.json();
};

export const getOrders = async (token: string) => {
  const res = await fetch(`${BASE_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Lỗi khi tải đơn hàng");
  return res.json();
};

export const getFlashSaleProducts = async () => {
  const res = await fetch(`${BASE_URL}/products/flashsale`);
  if (!res.ok) throw new Error("Lỗi tải flash sale");
  return res.json();
};

// ─── Bulk Order ──────────────────────────────────────────
export type BulkOrderItem = {
  productId: string | number;
  productName: string;
  kg: number;
  pricePerKg: number;
  subtotal: number;
  note: string;
};

export const createBulkOrder = async (
  token: string,
  payload: {
    orderCode: string;
    orderDate: string;
    items: BulkOrderItem[];
    totalPrice: number;
  }
) => {
  const res = await fetch(`${BASE_URL}/bulk-orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Gửi đơn hàng thất bại");
  return res.json();
};
const BASE_URL = "http://192.168.1.9:3000";

// =======================
// 🔐 REGISTER
// =======================
export async function registerUser(data: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  try {
    const res = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      throw new Error(json.message || 'Đăng ký thất bại');
    }

    return json;
  } catch (err: any) {
    throw new Error(err.message || 'Lỗi kết nối server');
  }
}
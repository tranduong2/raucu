const BASE_URL = "http://192.168.1.9:3000";

// =======================
// 👤 UPDATE PROFILE
// =======================
export async function updateUserProfile(data: {
  email: string;
  username: string;
  address: string;
  phone: string;
}) {
  const res = await fetch(`${BASE_URL}/update-profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || 'Cập nhật thất bại');
  }

  return json;
}

// =======================
// 📲 SEND OTP
// =======================
export async function sendOtp(phone: string) {
  const res = await fetch(`${BASE_URL}/send-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ phone }),
  });

  const json = await res.json();

  if (!res.ok) throw new Error(json.message);
  return json;
}

// =======================
// 🔐 VERIFY OTP
// =======================
export async function verifyOtp(phone: string, otp: string) {
  const res = await fetch(`${BASE_URL}/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ phone, otp }),
  });

  const json = await res.json();

  if (!res.ok) throw new Error(json.message);
  return json;
}

// =======================
// 📥 GET USER (QUAN TRỌNG)
// =======================
export async function getUserByEmail(email: string) {
  const res = await fetch(`${BASE_URL}/user/${email}`);

  const json = await res.json();

  if (!res.ok) throw new Error(json.message);
  return json;
}
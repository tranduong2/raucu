export type RootStackParamList = {
  Home: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  Payment: { payMethod: "cod" | "bank" };
  OrderTracking: {
    orderId: string;
    payMethod: "cod" | "bank";
    totalAmount: number;
  };
  Success: undefined;
  Login: undefined;
  Register: undefined;
  UserProfileSetup: {
    name: string;
    email: string;
    phone: string;
  };
};
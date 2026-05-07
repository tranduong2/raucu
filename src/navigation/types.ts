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
  InvoiceScreen: {
    checkedItems: {
      product: {
        id: string | number;
        name: string;
        price: string | number;
        cat: string;
        imageUrl?: string;
      };
      kg: number;
      note: string;
    }[];
    orderCode: string;
    orderDate: string;
  };
  BulkOrder: undefined;
  Success: undefined;
  Login: undefined;
  Register: undefined;
  UserProfileSetup: {
    name: string;
    email: string;
    phone: string;
  };
};
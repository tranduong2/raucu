// src/types/react-native-momosdk.d.ts
declare module 'react-native-momosdk' {
  interface MoMoRequestData {
    environment: string;
    action: string;
    merchantname: string;
    merchantcode: string;
    merchantnamelabel?: string;
    description: string;
    amount: number;
    orderId: string;
    orderLabel?: string;
    fee?: number;
    appScheme?: string;
    username?: string;
    extra?: string;
  }

  interface MoMoResponse {
    status: number;       // 0 = success
    message: string;
    data: string;         // momoToken
    phonenumber: string;
    fromapp: string;
  }

  const RNMomosdk: {
    requestPayment: (data: MoMoRequestData) => Promise<MoMoResponse>;
  };

  export default RNMomosdk;
}
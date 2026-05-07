// src/types/momo.ts
export interface MoMoRequestData {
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

export interface MoMoResponse {
  status: number;
  message: string;
  data: string;
  phonenumber: string;
  fromapp: string;
}
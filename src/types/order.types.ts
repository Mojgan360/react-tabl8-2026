import type { Medicine } from "./medicine.types";

export type OrderStatus = "Utkast" | "Skickad" | "Bekraftad" | "Levererad";

export type CareUnit = "Vardenhet Nord" | "Vardenhet Syd" | "Vardenhet Ost";

export type MedicineOption = {
  id: string;
  namn: string;
  atcKod: string;
};

export type OrderItem = {
  medicineId: string;
  medicineName: string;
  quantity: number;
};

export type Order = {
  id: number;
  careUnit: CareUnit;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
};

export type Page2Props = {
  medicines: Medicine[];
  onOrderDelivered: (items: OrderItem[]) => void;
};

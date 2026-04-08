import type { CareUnit, MedicineOption, OrderItem } from "./order.types";

export type OrderModalProps = {
  show: boolean;
  isEditing: boolean;
  careUnit: CareUnit;
  selectedMedicineId: string;
  quantity: string;
  draftItems: OrderItem[];
  medicines: MedicineOption[];
  onCareUnitChange: (value: CareUnit) => void;
  onSelectedMedicineIdChange: (value: string) => void;
  onQuantityChange: (value: string) => void;
  onAddItem: () => void;
  onRemoveItem: (medicineId: string) => void;
  onClose: () => void;
  onSave: () => void;
};

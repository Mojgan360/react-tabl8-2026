export type MedicineNameModalProps = {
  show: boolean;
  isEditing: boolean;
  namn: string;
  atcKod: string;
  form: string;
  styrka: string;
  lagersaldo: string;
  onNamnChange: (value: string) => void;
  onAtcKodChange: (value: string) => void;
  onFormChange: (value: string) => void;
  onStyrkaChange: (value: string) => void;
  onLagersaldoChange: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
  canSave: boolean;
};

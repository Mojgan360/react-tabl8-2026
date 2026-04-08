export type MedicineForm =
  | "Tablett"
  | "Kapsel"
  | "Injektionslosning"
  | "Oral losning";

export type Medicine = {
  id: number;
  namn: string;
  atcKod: string;
  form: MedicineForm;
  styrka: string;
  lagersaldo: number;
};

export type MedicineInput = {
  namn: string;
  atcKod: string;
  form: MedicineForm;
  styrka: string;
  lagersaldo: string;
};

export type Page1Props = {
  medicines: Medicine[];
  onMedicinesChange: (next: Medicine[]) => void;
  lowStockThreshold: number;
};

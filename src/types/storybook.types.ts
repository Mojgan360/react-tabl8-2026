import type * as React from "react";

export type StorybookUser = {
  name: string;
};

export interface HeaderProps {
  user?: StorybookUser;
  onLogin?: () => void;
  onLogout?: () => void;
  onCreateAccount?: () => void;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  primary?: boolean;
  primaryVariant?: "blue" | "tertiary" | "pink";
  backgroundColor?: string;
  size?: "small" | "medium" | "large";
  label: string;
  onClick?: () => void;
}

export type Person = {
  id: number;
  name: string;
  role: string;
  city: string;
  age: number;
  status: "Active" | "Offline" | "Vacation";
};

export type PersonTableArgs = {
  title?: string;
  searchPlaceholder?: string;
  enableGlobalSearch?: boolean;
  showColumnFilters?: boolean;
  filterColumns?: string[];
};

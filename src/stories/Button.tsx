import React from "react";
import type { ButtonProps } from "../types/storybook.types";

import "./button.css";

/** Primary UI component for user interaction */
export const Button = ({
  primary = false,
  primaryVariant,
  size = "medium",
  backgroundColor,
  label,
  ...props
}: ButtonProps) => {
  const resolvedPrimaryVariant = primaryVariant ?? "blue";
  const isPrimary = primary || primaryVariant !== undefined;

  const mode = isPrimary
    ? `storybook-button--primary-${resolvedPrimaryVariant}`
    : "storybook-button--secondary";
  return (
    <button
      type="button"
      className={["storybook-button", `storybook-button--${size}`, mode].join(
        " ",
      )}
      style={{ backgroundColor }}
      {...props}
    >
      {label}
    </button>
  );
};

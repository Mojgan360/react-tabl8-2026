import React from "react";

import "./button.css";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Is this the principal call to action on the page? */
  primary?: boolean;
  /** Primary color variant */
  primaryVariant?: "blue" | "tertiary" | "pink";
  /** What background color to use */
  backgroundColor?: string;
  /** How large should the button be? */
  size?: "small" | "medium" | "large";
  /** Button contents */
  label: string;
  /** Optional click handler */
  onClick?: () => void;
}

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

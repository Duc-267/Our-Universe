"use client";

import { useFormStatus } from "react-dom";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function FormSubmitButton({
  pendingLabel,
  children,
  className = "primary-button",
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  pendingLabel: string;
  children: ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending || disabled}
      aria-busy={pending}
      {...rest}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "outline";

export function AuthButton({
  children,
  isLoading,
  variant = "primary",
  className = "",
  size = "default",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  isLoading?: boolean;
  variant?: Variant;
  size?: "sm" | "default" | "lg";
}) {
  const sizes = {
    sm: "py-2 px-3 text-sm",
    default: "py-2.5 px-4 text-sm",
    lg: "py-3 px-5 text-base",
  };
  const variants: Record<Variant, string> = {
    primary: "auth-gradient-button text-white shadow-sm hover:shadow-md hover:opacity-90",
    ghost: "text-gray-600 hover:bg-gray-50",
    outline: "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
  };

  return (
    <button
      type={type}
      className={`flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-300 ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden>
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        children
      )}
    </button>
  );
}

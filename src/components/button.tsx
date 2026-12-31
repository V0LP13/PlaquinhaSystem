import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#F47700] text-white hover:bg-[#FF8A1E] shadow-[0_0_0_1px_rgba(244,119,0,0.4),0_8px_20px_rgba(244,119,0,0.15)] hover:shadow-[0_0_0_1px_rgba(255,138,30,0.5),0_10px_24px_rgba(244,119,0,0.22)]",
  secondary:
    "bg-[#1A1D23] text-[#FAFAFA] border border-[#2E323A] hover:bg-[#22262E] hover:border-[#3A3F4A]",
  outline:
    "border border-[#2E323A] bg-transparent text-[#D7DADF] hover:bg-[#1A1D23] hover:text-[#FAFAFA] hover:border-[#3A3F4A]",
  ghost: "text-[#A1A6B0] hover:bg-[#1A1D23] hover:text-[#FAFAFA]",
  danger:
    "bg-[rgba(240,82,82,0.10)] text-[#F36A6A] border border-[rgba(240,82,82,0.24)] hover:bg-[rgba(240,82,82,0.16)] hover:text-[#FF7B7B]",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-[12px] rounded-lg gap-1.5",
  md: "h-9 px-4 text-[13px] rounded-lg gap-2",
  lg: "h-10 px-5 text-[13px] rounded-lg gap-2",
  icon: "h-9 w-9 rounded-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center font-medium whitespace-nowrap transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(244,119,0,0.35)] focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985] select-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

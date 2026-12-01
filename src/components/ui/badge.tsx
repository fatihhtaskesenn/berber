import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "accent";
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-muted text-ink-secondary border-border-subtle",
  success: "bg-[#eaf6ef] text-[#1f6f4a] border-[#c4e6d2]",
  warning: "bg-[#fdf3e4] text-[#9a5b13] border-[#f2d6ae]",
  danger: "bg-[#fbeaea] text-[#a62b2b] border-[#efc2c2]",
  info: "bg-[#ebf3fa] text-[#265985] border-[#c3dbf0]",
  accent: "bg-accent-soft text-accent border-[#e4ccb0]",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}

import type { ReactNode } from "react";

export function StateScreen({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon?: ReactNode;
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-8 text-center">
      {icon}
      <h1 className="text-[28px] font-bold leading-tight">{title}</h1>
      <p className="text-[16px] text-[color:var(--text-secondary)]">{subtitle}</p>
      <button
        onClick={onAction}
        className="mt-2 rounded-full px-6 py-3 text-[15px] font-semibold"
        style={{ background: "var(--accent)", color: "var(--accent-on)" }}
      >
        {actionLabel}
      </button>
    </div>
  );
}

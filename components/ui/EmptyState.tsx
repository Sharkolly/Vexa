import type { ReactNode } from "react";
import { PackageOpen, type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  /** Icon component from lucide-react (defaults to PackageOpen) */
  icon?: LucideIcon;
  /** Main heading, e.g., "No products found" */
  title?: string;
  /** Helpful supporting text */
  description?: string;
  /** Optional button label (e.g., "Clear filters", "Add product") */
  actionLabel?: string;
  /** Optional click handler for the action button */
  onAction?: () => void;
  /** Optional custom slot if you need multiple buttons or a <Link /> */
  action?: ReactNode;
  /** Controls vertical breathing room inside its parent container */
  size?: "sm" | "md" | "lg";
  /** Extra classes for the outer wrapper */
  className?: string;
}

const sizeClasses = {
  sm: "min-h-[180px] py-8 px-4",
  md: "min-h-[280px] py-12 px-6",
  lg: "min-h-[400px] py-16 px-6",
};

export function EmptyState({
  icon: Icon = PackageOpen,
  title = "Nothing here yet",
  description = "There are no items to display at the moment.",
//   actionLabel,
//   onAction,
//   action,
  size = "md",
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 ${sizeClasses[size]} ${className}`}
    >
      <div className="mb-4 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} />
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-slate-900">
        {title}
      </h3>

      <p className="mt-1.5 max-w-sm text-xs sm:text-sm text-slate-500 leading-relaxed">
        {description}
      </p>

      {/* {(action || (actionLabel && onAction)) && (
        <div className="mt-5">
          {action ?? (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 active:scale-[0.98]"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )} */}
    </div>
  );
}
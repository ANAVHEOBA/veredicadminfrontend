'use client';

// =============================================================================
// TYPES
// =============================================================================

type BadgeVariant = 'default' | 'success' | 'danger' | 'warning' | 'info' | 'primary';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

// =============================================================================
// STYLES
// =============================================================================

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[var(--gray-100)] text-[var(--gray-600)]',
  success: 'bg-[var(--yes-green-bg)] text-[var(--yes-green)]',
  danger: 'bg-[var(--no-red-bg)] text-[var(--no-red)]',
  warning: 'bg-amber-100 text-amber-700',
  info: 'bg-blue-100 text-blue-700',
  primary: 'bg-[var(--primary)] bg-opacity-10 text-[var(--primary)]',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

// =============================================================================
// COMPONENT
// =============================================================================

export function Badge({
  variant = 'default',
  size = 'md',
  children,
  className = '',
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}

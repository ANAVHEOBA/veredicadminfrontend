'use client';

// =============================================================================
// TYPES
// =============================================================================

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

interface TableHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
}

interface TableRowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

interface TableHeadProps {
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

interface TableCellProps {
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

// =============================================================================
// COMPONENTS
// =============================================================================

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${className}`}>
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children, className = '' }: TableHeaderProps) {
  return (
    <thead className={`bg-[var(--gray-50)] ${className}`}>
      {children}
    </thead>
  );
}

export function TableBody({ children, className = '' }: TableBodyProps) {
  return (
    <tbody className={`divide-y divide-[var(--border)] ${className}`}>
      {children}
    </tbody>
  );
}

export function TableRow({ children, className = '', onClick, hoverable = true }: TableRowProps) {
  return (
    <tr
      className={`
        ${hoverable ? 'hover:bg-[var(--gray-50)] transition-colors' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export function TableHead({ children, className = '', align = 'left' }: TableHeadProps) {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <th
      className={`
        py-3 px-4 text-xs font-semibold text-[var(--gray-500)] uppercase tracking-wide
        ${alignClass[align]}
        ${className}
      `}
    >
      {children}
    </th>
  );
}

export function TableCell({ children, className = '', align = 'left' }: TableCellProps) {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <td className={`py-4 px-4 ${alignClass[align]} ${className}`}>
      {children}
    </td>
  );
}

// =============================================================================
// EMPTY STATE
// =============================================================================

interface TableEmptyProps {
  message?: string;
  description?: string;
  action?: React.ReactNode;
}

export function TableEmpty({
  message = 'No data found',
  description,
  action,
}: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={100} className="py-12">
        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-[var(--gray-300)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="mt-2 text-sm font-medium text-[var(--gray-600)]">{message}</p>
          {description && (
            <p className="mt-1 text-sm text-[var(--gray-500)]">{description}</p>
          )}
          {action && <div className="mt-4">{action}</div>}
        </div>
      </td>
    </tr>
  );
}

// =============================================================================
// LOADING STATE
// =============================================================================

interface TableLoadingProps {
  columns?: number;
  rows?: number;
}

export function TableLoading({ columns = 5, rows = 5 }: TableLoadingProps) {
  return (
    <>
      {[...Array(rows)].map((_, rowIndex) => (
        <tr key={rowIndex}>
          {[...Array(columns)].map((_, colIndex) => (
            <td key={colIndex} className="py-4 px-4">
              <div className="h-4 bg-[var(--gray-200)] rounded animate-pulse" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

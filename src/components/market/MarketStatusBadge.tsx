'use client';

import { Badge } from '@/components/ui/Badge';
import type { MarketStatus } from '@/types/market';

interface MarketStatusBadgeProps {
  status: MarketStatus;
}

const statusConfig: Record<MarketStatus, { variant: 'success' | 'danger' | 'default' | 'primary'; label: string }> = {
  open: { variant: 'success', label: 'Open' },
  trading_ended: { variant: 'default', label: 'Pending Resolution' },
  resolved: { variant: 'primary', label: 'Resolved' },
  voided: { variant: 'danger', label: 'Voided' },
};

export function MarketStatusBadge({ status }: MarketStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}

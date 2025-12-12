'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/providers/AdminAuthProvider';
import {
  useMarkets,
  useMarketRegistry,
  useAdminMarketActions,
} from '@/lib/hooks/useAdminMarket';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty, TableLoading } from '@/components/ui/Table';
import { MarketStatusBadge } from '@/components/market/MarketStatusBadge';
import { ResolveMarketModal } from '@/components/market/ResolveMarketModal';
import { VoidMarketModal } from '@/components/market/VoidMarketModal';
import type { Market, MarketStatus } from '@/types/market';

// =============================================================================
// FILTER TABS
// =============================================================================

function FilterTabs({
  active,
  onChange,
}: {
  active: MarketStatus | 'all';
  onChange: (status: MarketStatus | 'all') => void;
}) {
  const tabs: { value: MarketStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'open', label: 'Open' },
    { value: 'trading_ended', label: 'Pending' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'voided', label: 'Voided' },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            active === tab.value
              ? 'bg-[var(--primary)] text-white'
              : 'bg-[var(--gray-100)] text-[var(--gray-600)] hover:bg-[var(--gray-200)]'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// =============================================================================
// PLATFORM STATUS CARD
// =============================================================================

function PlatformStatusCard() {
  const { data: registry, isLoading } = useMarketRegistry();
  const { pause, unpause, isPausing, isUnpausing } = useAdminMarketActions();

  const handleTogglePause = async () => {
    if (registry?.isPaused) {
      await unpause();
    } else {
      await pause();
    }
  };

  if (isLoading) {
    return (
      <Card padding="md">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-[var(--gray-200)] rounded w-1/4" />
          <div className="h-8 bg-[var(--gray-200)] rounded w-1/2" />
        </div>
      </Card>
    );
  }

  if (!registry) return null;

  return (
    <Card>
      <CardHeader
        action={
          <Button
            variant={registry.isPaused ? 'success' : 'danger'}
            size="sm"
            onClick={handleTogglePause}
            isLoading={isPausing || isUnpausing}
          >
            {registry.isPaused ? 'Unpause Platform' : 'Pause Platform'}
          </Button>
        }
      >
        <CardTitle>Platform Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Status</p>
            <div className="mt-1">
              <Badge variant={registry.isPaused ? 'danger' : 'success'} dot>
                {registry.isPaused ? 'Paused' : 'Active'}
              </Badge>
            </div>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Total Markets</p>
            <p className="text-xl font-bold mt-1">{registry.marketCount}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Total Volume</p>
            <p className="text-xl font-bold mt-1">{registry.totalVolumeFormatted}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Creation Fee</p>
            <p className="text-xl font-bold mt-1">{registry.creationFeeFormatted}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// MARKET ROW
// =============================================================================

function MarketRow({
  market,
  onResolve,
  onVoid,
}: {
  market: Market;
  onResolve: (market: Market) => void;
  onVoid: (market: Market) => void;
}) {
  const canResolve = market.status === 'trading_ended';
  const canVoid = market.status === 'open' || market.status === 'trading_ended';

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const truncateId = (id: string) => `${id.slice(0, 6)}...${id.slice(-4)}`;

  return (
    <TableRow>
      <TableCell>
        <div className="max-w-xs">
          <p className="font-medium text-sm truncate">{market.title}</p>
          <p className="text-xs text-[var(--gray-500)] mt-0.5 font-mono">
            {truncateId(market.id)}
          </p>
        </div>
      </TableCell>
      <TableCell>
        <MarketStatusBadge status={market.status} />
      </TableCell>
      <TableCell>
        <span className="text-sm">{market.volume}</span>
      </TableCell>
      <TableCell>
        <span className="text-sm text-[var(--gray-600)]">{formatDate(market.endTime)}</span>
      </TableCell>
      <TableCell>
        {market.outcome ? (
          <Badge variant={market.outcome === 'yes' ? 'success' : 'danger'}>
            {market.outcome.toUpperCase()}
          </Badge>
        ) : (
          <span className="text-[var(--gray-400)]">-</span>
        )}
      </TableCell>
      <TableCell>
        <div className="flex gap-2">
          {canResolve && (
            <Button size="sm" onClick={() => onResolve(market)}>
              Resolve
            </Button>
          )}
          {canVoid && (
            <Button size="sm" variant="outline" onClick={() => onVoid(market)}>
              Void
            </Button>
          )}
          {!canResolve && !canVoid && (
            <span className="text-xs text-[var(--gray-400)]">No actions</span>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

// =============================================================================
// MAIN PAGE
// =============================================================================

export default function MarketsPage() {
  const { isAdmin, isLoading: authLoading } = useAdminAuth();
  const [statusFilter, setStatusFilter] = useState<MarketStatus | 'all'>('all');
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [modalType, setModalType] = useState<'resolve' | 'void' | null>(null);

  const {
    resolveMarket,
    voidMarket,
    isResolving,
    isVoiding,
  } = useAdminMarketActions();

  const { data: markets = [], isLoading: marketsLoading } = useMarkets({
    filters: statusFilter !== 'all' ? { status: statusFilter } : undefined,
    sortBy: 'newest',
  });

  const handleResolve = async (outcome: 'yes' | 'no') => {
    if (!selectedMarket) return;
    const result = await resolveMarket({ marketId: selectedMarket.id, outcome });
    if (result.success) {
      setSelectedMarket(null);
      setModalType(null);
    }
  };

  const handleVoid = async (reason: string) => {
    if (!selectedMarket) return;
    const result = await voidMarket({ marketId: selectedMarket.id, reason });
    if (result.success) {
      setSelectedMarket(null);
      setModalType(null);
    }
  };

  const openResolveModal = (market: Market) => {
    setSelectedMarket(market);
    setModalType('resolve');
  };

  const openVoidModal = (market: Market) => {
    setSelectedMarket(market);
    setModalType('void');
  };

  const closeModal = () => {
    setSelectedMarket(null);
    setModalType(null);
  };

  // Loading state
  if (authLoading) {
    return (
      <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-[var(--gray-200)] rounded w-48" />
          <div className="h-32 bg-[var(--gray-200)] rounded-xl" />
          <div className="h-64 bg-[var(--gray-200)] rounded-xl" />
        </div>
      </main>
    );
  }

  // Not admin
  if (!isAdmin) {
    return (
      <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
        <Card padding="lg">
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--no-red-bg)] flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--no-red)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-[var(--gray-600)]">
              Connect with an admin wallet to access this page.
            </p>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Markets</h1>

      {/* Platform Status */}
      <div className="mb-6">
        <PlatformStatusCard />
      </div>

      {/* Markets Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle>All Markets</CardTitle>
            <FilterTabs active={statusFilter} onChange={setStatusFilter} />
          </div>
        </CardHeader>

        <Table>
          <TableHeader>
            <TableRow hoverable={false}>
              <TableHead>Market</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Volume</TableHead>
              <TableHead>End Time</TableHead>
              <TableHead>Outcome</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {marketsLoading ? (
              <TableLoading columns={6} rows={5} />
            ) : markets.length === 0 ? (
              <TableEmpty message="No markets found" />
            ) : (
              markets.map((market) => (
                <MarketRow
                  key={market.id}
                  market={market}
                  onResolve={openResolveModal}
                  onVoid={openVoidModal}
                />
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Modals */}
      <ResolveMarketModal
        market={selectedMarket}
        isOpen={modalType === 'resolve'}
        onClose={closeModal}
        onResolve={handleResolve}
        isLoading={isResolving}
      />

      <VoidMarketModal
        market={selectedMarket}
        isOpen={modalType === 'void'}
        onClose={closeModal}
        onVoid={handleVoid}
        isLoading={isVoiding}
      />
    </main>
  );
}

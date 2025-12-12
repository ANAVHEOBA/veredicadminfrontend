'use client';

import Link from 'next/link';
import { useAdminAuth } from '@/providers/AdminAuthProvider';
import { useMarketRegistry, useMarkets } from '@/lib/hooks/useAdminMarket';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const { isAdmin, isLoading: authLoading, user } = useAdminAuth();
  const { data: registry, isLoading: registryLoading } = useMarketRegistry();
  const { data: markets = [] } = useMarkets();

  const pendingResolution = markets.filter((m) => m.status === 'trading_ended').length;
  const openMarkets = markets.filter((m) => m.status === 'open').length;

  if (authLoading || registryLoading) {
    return (
      <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-[var(--gray-200)] rounded w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-[var(--gray-200)] rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    );
  }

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
            <h2 className="text-xl font-bold mb-2">Admin Access Required</h2>
            <p className="text-[var(--gray-600)] mb-4">
              Connect a wallet that owns the AdminCap to access the admin panel.
            </p>
            {user && (
              <p className="text-sm text-[var(--gray-500)]">
                Connected: {user.address.slice(0, 8)}...{user.address.slice(-6)}
              </p>
            )}
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-[var(--gray-600)] mt-1">Platform overview</p>
      </div>

      {/* Alert if paused */}
      {registry?.isPaused && (
        <div className="mb-6 p-4 bg-[var(--no-red-bg)] border border-[var(--no-red)] rounded-xl flex items-center gap-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--no-red)" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span className="text-[var(--no-red)] font-medium">Platform is paused</span>
          <Link href="/markets" className="ml-auto text-sm text-[var(--no-red)] underline">
            Manage
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card padding="md">
          <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Status</p>
          <div className="mt-2">
            <Badge variant={registry?.isPaused ? 'danger' : 'success'} dot>
              {registry?.isPaused ? 'Paused' : 'Active'}
            </Badge>
          </div>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Total Markets</p>
          <p className="text-2xl font-bold mt-1">{registry?.marketCount ?? 0}</p>
          <p className="text-xs text-[var(--gray-500)]">{openMarkets} open</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Pending Resolution</p>
          <p className="text-2xl font-bold mt-1">{pendingResolution}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Total Volume</p>
          <p className="text-2xl font-bold mt-1">{registry?.totalVolumeFormatted ?? '0 SUI'}</p>
        </Card>
      </div>

      {/* Quick link to markets */}
      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Markets Management</h3>
              <p className="text-sm text-[var(--gray-500)] mt-1">
                Resolve, void, or manage platform markets
              </p>
            </div>
            <Link href="/markets">
              <Button>Go to Markets</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Pending alert */}
      {pendingResolution > 0 && (
        <Card className="mt-4">
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[var(--primary)] bg-opacity-10 flex items-center justify-center">
                <span className="text-[var(--primary)] font-bold">{pendingResolution}</span>
              </div>
              <div className="flex-1">
                <p className="font-medium">Markets need resolution</p>
                <p className="text-sm text-[var(--gray-500)]">Trading has ended, waiting for admin action</p>
              </div>
              <Link href="/markets">
                <Button size="sm">View</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

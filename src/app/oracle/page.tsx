'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/providers/AdminAuthProvider';
import {
  useOracleRegistry,
  useResolutionRequests,
  useRegisterProvider,
  useUpdateProvider,
  useSetDefaultBond,
  useSetDefaultDisputeWindow,
  useFinalizeDisputed,
  useResolvePriceFeed,
  useEmergencyOverride,
  useEmergencyVoid,
} from '@/lib/hooks/useAdminOracle';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { RegisterProviderModal } from '@/components/oracle/RegisterProviderModal';
import { UpdateProviderModal } from '@/components/oracle/UpdateProviderModal';
import { SetDefaultBondModal } from '@/components/oracle/SetDefaultBondModal';
import { SetDisputeWindowModal } from '@/components/oracle/SetDisputeWindowModal';
import { FinalizeDisputedModal } from '@/components/oracle/FinalizeDisputedModal';
import { EmergencyOverrideModal } from '@/components/oracle/EmergencyOverrideModal';
import { EmergencyVoidModal } from '@/components/oracle/EmergencyVoidModal';
import { ResolvePriceFeedModal } from '@/components/oracle/ResolvePriceFeedModal';
import type { OracleProvider, ResolutionRequest } from '@/types/oracle';

// =============================================================================
// ORACLE STATUS CARD
// =============================================================================

function OracleStatusCard() {
  const { data: registry, isLoading } = useOracleRegistry();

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

  if (!registry) {
    return (
      <Card padding="md">
        <div className="text-center py-4">
          <p className="text-[var(--gray-500)]">Oracle registry not found. Deploy the oracle module first.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Oracle System Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Status</p>
            <div className="mt-1">
              <Badge variant="success" dot>
                Active
              </Badge>
            </div>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Total Requests</p>
            <p className="text-xl font-bold mt-1">{registry.totalRequests}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Default Bond</p>
            <p className="text-xl font-bold mt-1">{registry.defaultBondFormatted}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Dispute Window</p>
            <p className="text-xl font-bold mt-1">{registry.defaultDisputeWindowFormatted}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// ORACLE SETTINGS CARD
// =============================================================================

function OracleSettingsCard() {
  const { data: registry } = useOracleRegistry();
  const { setDefaultBond, isLoading: isSettingBond } = useSetDefaultBond();
  const { setDefaultDisputeWindow, isLoading: isSettingWindow } = useSetDefaultDisputeWindow();

  const [modal, setModal] = useState<'bond' | 'window' | null>(null);

  if (!registry) return null;

  const handleSaveBond = async (newBond: number) => {
    const result = await setDefaultBond({ newBond });
    if (result.success) {
      setModal(null);
    }
  };

  const handleSaveWindow = async (newWindow: number) => {
    const result = await setDefaultDisputeWindow({ newWindow });
    if (result.success) {
      setModal(null);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Oracle Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Default Bond */}
            <div className="flex items-center justify-between p-4 bg-[var(--gray-50)] rounded-lg">
              <div>
                <p className="font-medium">Default Bond Amount</p>
                <p className="text-sm text-[var(--gray-500)]">Required bond for proposing resolutions</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-bold">{registry.defaultBondFormatted}</span>
                <Button size="sm" variant="outline" onClick={() => setModal('bond')}>
                  Edit
                </Button>
              </div>
            </div>

            {/* Dispute Window */}
            <div className="flex items-center justify-between p-4 bg-[var(--gray-50)] rounded-lg">
              <div>
                <p className="font-medium">Default Dispute Window</p>
                <p className="text-sm text-[var(--gray-500)]">Time allowed for disputing proposals</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-bold">{registry.defaultDisputeWindowFormatted}</span>
                <Button size="sm" variant="outline" onClick={() => setModal('window')}>
                  Edit
                </Button>
              </div>
            </div>

            {/* Admin Address */}
            <div className="flex items-center justify-between p-4 bg-[var(--gray-50)] rounded-lg">
              <div>
                <p className="font-medium">Oracle Admin</p>
                <p className="text-sm text-[var(--gray-500)] font-mono">
                  {registry.admin.slice(0, 10)}...{registry.admin.slice(-8)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <SetDefaultBondModal
        currentBond={registry.defaultBond}
        currentBondFormatted={registry.defaultBondFormatted}
        isOpen={modal === 'bond'}
        onClose={() => setModal(null)}
        onSave={handleSaveBond}
        isLoading={isSettingBond}
      />

      <SetDisputeWindowModal
        currentWindow={registry.defaultDisputeWindow}
        currentWindowFormatted={registry.defaultDisputeWindowFormatted}
        isOpen={modal === 'window'}
        onClose={() => setModal(null)}
        onSave={handleSaveWindow}
        isLoading={isSettingWindow}
      />
    </>
  );
}

// =============================================================================
// ORACLE PROVIDERS CARD
// =============================================================================

function OracleProvidersCard() {
  const { data: registry } = useOracleRegistry();
  const { registerProvider, isLoading: isRegistering } = useRegisterProvider();
  const { updateProvider, isLoading: isUpdating } = useUpdateProvider();

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editProvider, setEditProvider] = useState<OracleProvider | null>(null);

  const handleRegister = async (params: {
    name: string;
    providerType: number;
    minBond: number;
    disputeWindow: number;
  }) => {
    const result = await registerProvider(params);
    if (result.success) {
      setShowRegisterModal(false);
    }
  };

  const handleUpdate = async (params: {
    name: string;
    minBond: number;
    disputeWindow: number;
    isActive: boolean;
  }) => {
    const result = await updateProvider(params);
    if (result.success) {
      setEditProvider(null);
    }
  };

  const providers = registry?.providers || [];

  return (
    <>
      <Card>
        <CardHeader
          action={
            <Button size="sm" onClick={() => setShowRegisterModal(true)}>
              Register Provider
            </Button>
          }
        >
          <CardTitle>Oracle Providers</CardTitle>
        </CardHeader>

        <Table>
          <TableHeader>
            <TableRow hoverable={false}>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Min Bond</TableHead>
              <TableHead>Dispute Window</TableHead>
              <TableHead>Resolutions</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {providers.length === 0 ? (
              <TableEmpty message="No oracle providers registered" />
            ) : (
              providers.map((provider, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <span className="font-medium">{provider.name}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="info" size="sm">
                      {provider.providerType.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={provider.isActive ? 'success' : 'danger'} dot size="sm">
                      {provider.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>{provider.minBondFormatted}</TableCell>
                  <TableCell>{provider.disputeWindowFormatted}</TableCell>
                  <TableCell>{provider.totalResolutions}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditProvider(provider)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Register Modal */}
      <RegisterProviderModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onSave={handleRegister}
        isLoading={isRegistering}
      />

      {/* Update Modal */}
      <UpdateProviderModal
        provider={editProvider}
        isOpen={!!editProvider}
        onClose={() => setEditProvider(null)}
        onSave={handleUpdate}
        isLoading={isUpdating}
      />
    </>
  );
}

// =============================================================================
// RESOLUTION REQUESTS CARD
// =============================================================================

function ResolutionRequestsCard() {
  const { data: requests, isLoading } = useResolutionRequests();
  const { finalizeDisputed, isLoading: isFinalizing } = useFinalizeDisputed();
  const { emergencyOverride, isLoading: isOverriding } = useEmergencyOverride();
  const { emergencyVoid, isLoading: isVoiding } = useEmergencyVoid();
  const { resolvePriceFeed, isLoading: isResolving } = useResolvePriceFeed();

  const [selectedRequest, setSelectedRequest] = useState<ResolutionRequest | null>(null);
  const [modal, setModal] = useState<'finalize' | 'override' | 'void' | 'priceFeed' | null>(null);

  const handleFinalize = async (params: {
    requestId: string;
    marketId: string;
    finalOutcome: 'yes' | 'no';
  }) => {
    const result = await finalizeDisputed(params);
    if (result.success) {
      setModal(null);
      setSelectedRequest(null);
    }
  };

  const handleOverride = async (params: {
    requestId: string;
    marketId: string;
    finalOutcome: 'yes' | 'no';
    reason: string;
  }) => {
    const result = await emergencyOverride(params);
    if (result.success) {
      setModal(null);
      setSelectedRequest(null);
    }
  };

  const handleVoid = async (params: {
    requestId: string;
    marketId: string;
    reason: string;
  }) => {
    const result = await emergencyVoid(params);
    if (result.success) {
      setModal(null);
      setSelectedRequest(null);
    }
  };

  const handlePriceFeed = async (params: {
    marketId: string;
    price: number;
    threshold: number;
    comparison: number;
  }) => {
    const result = await resolvePriceFeed(params);
    if (result.success) {
      setModal(null);
      setSelectedRequest(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'warning' | 'info' | 'danger' | 'success' | 'default'> = {
      pending: 'warning',
      proposed: 'info',
      disputed: 'danger',
      finalized: 'success',
      cancelled: 'default',
    };
    return <Badge variant={variants[status] || 'default'} size="sm">{status}</Badge>;
  };

  if (isLoading) {
    return (
      <Card padding="md">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-[var(--gray-200)] rounded w-1/4" />
          <div className="h-32 bg-[var(--gray-200)] rounded" />
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Resolution Requests</CardTitle>
        </CardHeader>

        <Table>
          <TableHeader>
            <TableRow hoverable={false}>
              <TableHead>Request ID</TableHead>
              <TableHead>Market ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Proposed</TableHead>
              <TableHead>Requester Bond</TableHead>
              <TableHead>Request Time</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!requests || requests.length === 0 ? (
              <TableEmpty message="No resolution requests found" />
            ) : (
              requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <span className="font-mono text-sm">{request.requestId}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm">{request.marketId}</span>
                  </TableCell>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  <TableCell>
                    {request.proposedOutcome ? (
                      <Badge
                        variant={request.proposedOutcome === 'yes' ? 'success' : 'danger'}
                        size="sm"
                      >
                        {request.proposedOutcome.toUpperCase()}
                      </Badge>
                    ) : (
                      <span className="text-[var(--gray-400)]">-</span>
                    )}
                  </TableCell>
                  <TableCell>{request.requesterBondFormatted}</TableCell>
                  <TableCell>
                    <span className="text-sm">{request.requestTime.toLocaleDateString()}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {request.status === 'disputed' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedRequest(request);
                            setModal('finalize');
                          }}
                        >
                          Finalize
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedRequest(request);
                          setModal('override');
                        }}
                      >
                        Override
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedRequest(request);
                          setModal('void');
                        }}
                      >
                        Void
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Finalize Disputed Modal */}
      <FinalizeDisputedModal
        request={selectedRequest}
        isOpen={modal === 'finalize'}
        onClose={() => {
          setModal(null);
          setSelectedRequest(null);
        }}
        onFinalize={handleFinalize}
        isLoading={isFinalizing}
      />

      {/* Emergency Override Modal */}
      <EmergencyOverrideModal
        request={selectedRequest}
        isOpen={modal === 'override'}
        onClose={() => {
          setModal(null);
          setSelectedRequest(null);
        }}
        onOverride={handleOverride}
        isLoading={isOverriding}
      />

      {/* Emergency Void Modal */}
      <EmergencyVoidModal
        request={selectedRequest}
        isOpen={modal === 'void'}
        onClose={() => {
          setModal(null);
          setSelectedRequest(null);
        }}
        onVoid={handleVoid}
        isLoading={isVoiding}
      />

      {/* Price Feed Resolution Modal */}
      <ResolvePriceFeedModal
        marketId={selectedRequest?.marketId.toString() || ''}
        isOpen={modal === 'priceFeed'}
        onClose={() => {
          setModal(null);
          setSelectedRequest(null);
        }}
        onResolve={handlePriceFeed}
        isLoading={isResolving}
      />
    </>
  );
}

// =============================================================================
// MAIN PAGE
// =============================================================================

export default function OraclePage() {
  const { isOracleAdmin, isLoading: authLoading } = useAdminAuth();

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

  // Not oracle admin
  if (!isOracleAdmin) {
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
              Connect with a wallet that owns OracleAdminCap to access this page.
            </p>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Oracle Management</h1>

      <div className="space-y-6">
        {/* Oracle Status */}
        <OracleStatusCard />

        {/* Oracle Settings */}
        <OracleSettingsCard />

        {/* Oracle Providers */}
        <OracleProvidersCard />

        {/* Resolution Requests */}
        <ResolutionRequestsCard />
      </div>
    </main>
  );
}

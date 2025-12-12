'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { ResolutionRequest } from '@/types/oracle';

interface EmergencyOverrideModalProps {
  request: ResolutionRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onOverride: (params: {
    requestId: string;
    marketId: string;
    finalOutcome: 'yes' | 'no';
    reason: string;
  }) => Promise<void>;
  isLoading: boolean;
}

export function EmergencyOverrideModal({
  request,
  isOpen,
  onClose,
  onOverride,
  isLoading,
}: EmergencyOverrideModalProps) {
  const [selectedOutcome, setSelectedOutcome] = useState<'yes' | 'no'>('yes');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleOverride = async () => {
    if (!request) return;

    if (!reason.trim()) {
      setError('Reason is required for emergency override');
      return;
    }

    if (reason.trim().length < 10) {
      setError('Please provide a more detailed reason (at least 10 characters)');
      return;
    }

    setError('');
    await onOverride({
      requestId: request.id,
      marketId: request.marketId.toString(),
      finalOutcome: selectedOutcome,
      reason: reason.trim(),
    });
  };

  const handleClose = () => {
    setSelectedOutcome('yes');
    setReason('');
    setError('');
    onClose();
  };

  if (!request) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Emergency Override</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-medium">Emergency Action</p>
            <p className="text-xs text-red-700 mt-1">
              Use this only when the normal resolution process is stuck or has failed.
              This action bypasses the standard dispute mechanism.
            </p>
          </div>

          <div className="p-3 bg-[var(--gray-50)] rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Request ID:</span>
              <span className="font-mono">{request.requestId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Market ID:</span>
              <span className="font-mono">{request.marketId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Current Status:</span>
              <span className="font-medium capitalize">{request.status}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Requester:</span>
              <span className="font-mono text-xs">{request.requester.slice(0, 8)}...{request.requester.slice(-6)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--gray-700)] mb-3">
              Select Final Outcome
            </label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setSelectedOutcome('yes')}
                className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-colors ${
                  selectedOutcome === 'yes'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-[var(--gray-300)] hover:border-green-300'
                }`}
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setSelectedOutcome('no')}
                className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-colors ${
                  selectedOutcome === 'no'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-[var(--gray-300)] hover:border-red-300'
                }`}
              >
                NO
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--gray-700)] mb-2">
              Reason for Override *
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this emergency override is necessary..."
              rows={3}
              className="w-full px-3 py-2 border border-[var(--gray-300)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none"
            />
            {error && (
              <p className="mt-1 text-sm text-red-600">{error}</p>
            )}
          </div>

          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-xs text-orange-700">
              <strong>Warning:</strong> Emergency overrides are logged on-chain. The reason you provide
              will be permanently recorded. Use this feature responsibly.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleOverride} isLoading={isLoading}>
          Override Resolution
        </Button>
      </ModalFooter>
    </Modal>
  );
}

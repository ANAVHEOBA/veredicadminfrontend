'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { ResolutionRequest } from '@/types/oracle';

interface EmergencyVoidModalProps {
  request: ResolutionRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onVoid: (params: {
    requestId: string;
    marketId: string;
    reason: string;
  }) => Promise<void>;
  isLoading: boolean;
}

export function EmergencyVoidModal({
  request,
  isOpen,
  onClose,
  onVoid,
  isLoading,
}: EmergencyVoidModalProps) {
  const [reason, setReason] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState('');

  const handleVoid = async () => {
    if (!request) return;

    if (!reason.trim()) {
      setError('Reason is required for voiding');
      return;
    }

    if (reason.trim().length < 10) {
      setError('Please provide a more detailed reason (at least 10 characters)');
      return;
    }

    if (confirmText !== 'VOID') {
      setError('Please type VOID to confirm');
      return;
    }

    setError('');
    await onVoid({
      requestId: request.id,
      marketId: request.marketId.toString(),
      reason: reason.trim(),
    });
  };

  const handleClose = () => {
    setReason('');
    setConfirmText('');
    setError('');
    onClose();
  };

  if (!request) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Emergency Void Market</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-medium">Destructive Action</p>
            <p className="text-xs text-red-700 mt-1">
              Voiding a market will cancel all trades and return funds to participants.
              This action cannot be undone.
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
              <span className="text-[var(--gray-500)]">Total Bonds:</span>
              <span className="font-medium">
                {request.requesterBondFormatted} + {request.proposerBondFormatted} + {request.disputerBondFormatted}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--gray-700)] mb-2">
              Reason for Voiding *
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this market must be voided..."
              rows={3}
              className="w-full px-3 py-2 border border-[var(--gray-300)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--gray-700)] mb-2">
              Type VOID to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
              placeholder="VOID"
              className="w-full px-3 py-2 border border-[var(--gray-300)] rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-xs text-orange-700">
              <strong>Impact:</strong> All positions will be closed at their entry price.
              No profit or loss will be realized. All bonds will be returned.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={handleVoid}
          isLoading={isLoading}
          disabled={confirmText !== 'VOID'}
        >
          Void Market
        </Button>
      </ModalFooter>
    </Modal>
  );
}

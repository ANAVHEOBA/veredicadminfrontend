'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { ResolutionRequest } from '@/types/oracle';

interface FinalizeDisputedModalProps {
  request: ResolutionRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onFinalize: (params: {
    requestId: string;
    marketId: string;
    finalOutcome: 'yes' | 'no';
  }) => Promise<void>;
  isLoading: boolean;
}

export function FinalizeDisputedModal({
  request,
  isOpen,
  onClose,
  onFinalize,
  isLoading,
}: FinalizeDisputedModalProps) {
  const [selectedOutcome, setSelectedOutcome] = useState<'yes' | 'no'>('yes');

  const handleFinalize = async () => {
    if (!request) return;

    await onFinalize({
      requestId: request.id,
      marketId: request.marketId.toString(),
      finalOutcome: selectedOutcome,
    });
  };

  const handleClose = () => {
    setSelectedOutcome('yes');
    onClose();
  };

  if (!request) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Finalize Disputed Resolution</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800 font-medium">Admin Decision Required</p>
            <p className="text-xs text-yellow-700 mt-1">
              This resolution has been disputed. As an admin, you must decide the final outcome.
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
              <span className="text-[var(--gray-500)]">Oracle Source:</span>
              <span className="font-medium">{request.oracleSource}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Proposed Outcome:</span>
              <span className={`font-medium uppercase ${request.proposedOutcome === 'yes' ? 'text-green-600' : 'text-red-600'}`}>
                {request.proposedOutcome || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Proposer Bond:</span>
              <span className="font-medium">{request.proposerBondFormatted}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Disputer Bond:</span>
              <span className="font-medium">{request.disputerBondFormatted}</span>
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

          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-xs text-orange-700">
              <strong>Warning:</strong> This action is irreversible. The losing party will have their bond slashed
              and distributed to the winning party.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleFinalize} isLoading={isLoading}>
          Finalize as {selectedOutcome.toUpperCase()}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

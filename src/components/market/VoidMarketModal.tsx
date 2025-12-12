'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import type { Market } from '@/types/market';

interface VoidMarketModalProps {
  market: Market | null;
  isOpen: boolean;
  onClose: () => void;
  onVoid: (reason: string) => Promise<void>;
  isLoading: boolean;
}

export function VoidMarketModal({
  market,
  isOpen,
  onClose,
  onVoid,
  isLoading,
}: VoidMarketModalProps) {
  const [reason, setReason] = useState('');

  const handleVoid = async () => {
    await onVoid(reason || 'Voided by admin');
    setReason('');
  };

  const handleClose = () => {
    setReason('');
    onClose();
  };

  if (!market) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Void Market</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[var(--gray-500)]">Market</p>
            <p className="font-medium mt-1">{market.title}</p>
          </div>

          <div className="p-4 bg-[var(--no-red-bg)] border border-[var(--no-red)] border-opacity-20 rounded-lg">
            <div className="flex gap-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--no-red)"
                strokeWidth="2"
                className="flex-shrink-0 mt-0.5"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <div>
                <p className="font-medium text-[var(--no-red)]">Warning</p>
                <p className="text-sm text-[var(--gray-600)] mt-1">
                  Voiding this market will cancel all trades. Users will be refunded their collateral.
                  This action cannot be undone.
                </p>
              </div>
            </div>
          </div>

          <Textarea
            label="Reason for voiding"
            placeholder="Enter the reason for voiding this market..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            hint="This will be visible to users"
          />
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleVoid} isLoading={isLoading}>
          Void Market
        </Button>
      </ModalFooter>
    </Modal>
  );
}

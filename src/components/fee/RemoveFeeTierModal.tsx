'use client';

import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { FeeTier } from '@/types/fee';

interface RemoveFeeTierModalProps {
  tier: (FeeTier & { index: number }) | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isLoading: boolean;
}

export function RemoveFeeTierModal({
  tier,
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}: RemoveFeeTierModalProps) {
  if (!tier) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <ModalHeader onClose={onClose}>Remove Fee Tier</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-4 bg-[var(--no-red-bg)] rounded-lg border border-[var(--no-red)]">
            <p className="text-sm text-[var(--no-red)] font-medium">
              Are you sure you want to remove this tier?
            </p>
          </div>

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--gray-500)]">Name</span>
                <span className="font-medium">{tier.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--gray-500)]">Min Volume</span>
                <span className="font-medium">{tier.minVolumeFormatted}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--gray-500)]">Fee Rate</span>
                <span className="font-medium">{(tier.feeBps / 100).toFixed(2)}%</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--gray-500)]">
            Users currently at this tier will be reassigned to the next applicable tier based on their volume.
          </p>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} isLoading={isLoading}>
          Remove Tier
        </Button>
      </ModalFooter>
    </Modal>
  );
}

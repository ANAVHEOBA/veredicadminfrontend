'use client';

import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { Market } from '@/types/market';

interface ResolveMarketModalProps {
  market: Market | null;
  isOpen: boolean;
  onClose: () => void;
  onResolve: (outcome: 'yes' | 'no') => Promise<void>;
  isLoading: boolean;
}

export function ResolveMarketModal({
  market,
  isOpen,
  onClose,
  onResolve,
  isLoading,
}: ResolveMarketModalProps) {
  if (!market) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalHeader onClose={onClose}>Resolve Market</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[var(--gray-500)]">Market</p>
            <p className="font-medium mt-1">{market.title}</p>
          </div>

          <div className="p-4 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide mb-2">
              Select winning outcome
            </p>
            <p className="text-sm text-[var(--gray-600)]">
              This action is irreversible. Users will be able to claim their winnings based on your selection.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onResolve('yes')}
              disabled={isLoading}
              className="p-4 rounded-xl border-2 border-[var(--yes-green)] bg-[var(--yes-green-bg)] hover:bg-[var(--yes-green)] hover:text-white transition-colors disabled:opacity-50 group"
            >
              <div className="text-center">
                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-[var(--yes-green)] text-white flex items-center justify-center group-hover:bg-white group-hover:text-[var(--yes-green)]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <p className="font-semibold text-[var(--yes-green)] group-hover:text-white">
                  {market.outcomeYesLabel || 'YES'}
                </p>
              </div>
            </button>

            <button
              onClick={() => onResolve('no')}
              disabled={isLoading}
              className="p-4 rounded-xl border-2 border-[var(--no-red)] bg-[var(--no-red-bg)] hover:bg-[var(--no-red)] hover:text-white transition-colors disabled:opacity-50 group"
            >
              <div className="text-center">
                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-[var(--no-red)] text-white flex items-center justify-center group-hover:bg-white group-hover:text-[var(--no-red)]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </div>
                <p className="font-semibold text-[var(--no-red)] group-hover:text-white">
                  {market.outcomeNoLabel || 'NO'}
                </p>
              </div>
            </button>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

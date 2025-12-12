'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ORACLE_CONSTANTS } from '@/lib/config';

interface SetDisputeWindowModalProps {
  currentWindow: number;
  currentWindowFormatted: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newWindow: number) => Promise<void>;
  isLoading: boolean;
}

export function SetDisputeWindowModal({
  currentWindow,
  currentWindowFormatted,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: SetDisputeWindowModalProps) {
  const [windowHours, setWindowHours] = useState((currentWindow / 3_600_000).toString());
  const [error, setError] = useState('');

  const handleSave = async () => {
    const windowMs = Math.round(parseFloat(windowHours) * 3_600_000);

    if (isNaN(windowMs) || windowMs <= 0) {
      setError('Please enter a valid duration');
      return;
    }

    if (windowMs > ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW) {
      setError(`Dispute window cannot exceed ${ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW / 3_600_000} hours`);
      return;
    }

    setError('');
    await onSave(windowMs);
  };

  const handleClose = () => {
    setWindowHours((currentWindow / 3_600_000).toString());
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="sm">
      <ModalHeader onClose={handleClose}>Set Default Dispute Window</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Dispute Window (hours)"
            type="number"
            step="0.5"
            min="0.5"
            max={ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW / 3_600_000}
            value={windowHours}
            onChange={(e) => setWindowHours(e.target.value)}
            error={error}
            hint={`Current: ${currentWindowFormatted} | Max: ${ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW / 3_600_000} hours`}
          />

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)]">
              The dispute window is the period after a proposal during which users can challenge
              the proposed resolution. After this window expires, the proposal can be finalized.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading}>
          Save Changes
        </Button>
      </ModalFooter>
    </Modal>
  );
}

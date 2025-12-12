'use client';

import { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface EditSharesModalProps {
  protocolShareBps: number;
  creatorShareBps: number;
  referralShareBps: number;
  isOpen: boolean;
  onClose: () => void;
  onSave: (shares: { protocol: number; creator: number; referral: number }) => Promise<void>;
  isLoading: boolean;
}

export function EditSharesModal({
  protocolShareBps,
  creatorShareBps,
  referralShareBps,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: EditSharesModalProps) {
  const [protocol, setProtocol] = useState((protocolShareBps / 100).toString());
  const [creator, setCreator] = useState((creatorShareBps / 100).toString());
  const [referral, setReferral] = useState((referralShareBps / 100).toString());
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setProtocol((protocolShareBps / 100).toString());
      setCreator((creatorShareBps / 100).toString());
      setReferral((referralShareBps / 100).toString());
    }
  }, [isOpen, protocolShareBps, creatorShareBps, referralShareBps]);

  const total = parseFloat(protocol || '0') + parseFloat(creator || '0') + parseFloat(referral || '0');

  const handleSave = async () => {
    const protocolVal = parseFloat(protocol);
    const creatorVal = parseFloat(creator);
    const referralVal = parseFloat(referral);

    if (isNaN(protocolVal) || isNaN(creatorVal) || isNaN(referralVal)) {
      setError('Please enter valid percentages');
      return;
    }

    if (protocolVal < 0 || creatorVal < 0 || referralVal < 0) {
      setError('Shares cannot be negative');
      return;
    }

    const totalBps = Math.round(protocolVal * 100) + Math.round(creatorVal * 100) + Math.round(referralVal * 100);
    if (totalBps !== 10000) {
      setError('Shares must sum to exactly 100%');
      return;
    }

    setError('');
    await onSave({
      protocol: Math.round(protocolVal * 100),
      creator: Math.round(creatorVal * 100),
      referral: Math.round(referralVal * 100),
    });
  };

  const handleClose = () => {
    setProtocol((protocolShareBps / 100).toString());
    setCreator((creatorShareBps / 100).toString());
    setReferral((referralShareBps / 100).toString());
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Edit Fee Distribution</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Protocol Share (%)"
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={protocol}
            onChange={(e) => setProtocol(e.target.value)}
            hint="Portion of fees going to protocol treasury"
          />

          <Input
            label="Creator Share (%)"
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={creator}
            onChange={(e) => setCreator(e.target.value)}
            hint="Portion of fees going to market creators"
          />

          <Input
            label="Referral Share (%)"
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={referral}
            onChange={(e) => setReferral(e.target.value)}
            hint="Portion of fees going to referrers"
          />

          <div className={`p-3 rounded-lg ${Math.abs(total - 100) < 0.01 ? 'bg-[var(--yes-green-bg)]' : 'bg-[var(--no-red-bg)]'}`}>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total</span>
              <span className={`font-bold ${Math.abs(total - 100) < 0.01 ? 'text-[var(--yes-green)]' : 'text-[var(--no-red)]'}`}>
                {total.toFixed(2)}%
              </span>
            </div>
            {Math.abs(total - 100) >= 0.01 && (
              <p className="text-xs text-[var(--no-red)] mt-1">
                Shares must sum to exactly 100%
              </p>
            )}
          </div>

          {error && (
            <p className="text-sm text-[var(--no-red)]">{error}</p>
          )}
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading} disabled={Math.abs(total - 100) >= 0.01}>
          Save Changes
        </Button>
      </ModalFooter>
    </Modal>
  );
}

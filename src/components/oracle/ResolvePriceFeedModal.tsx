'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ORACLE_CONSTANTS } from '@/lib/config';

interface ResolvePriceFeedModalProps {
  marketId: string;
  isOpen: boolean;
  onClose: () => void;
  onResolve: (params: {
    marketId: string;
    price: number;
    threshold: number;
    comparison: number;
  }) => Promise<void>;
  isLoading: boolean;
}

const COMPARISON_OPTIONS = [
  { value: ORACLE_CONSTANTS.COMPARE_GREATER, label: 'Greater than (>)', symbol: '>' },
  { value: ORACLE_CONSTANTS.COMPARE_LESS, label: 'Less than (<)', symbol: '<' },
  { value: ORACLE_CONSTANTS.COMPARE_EQUAL, label: 'Equal to (=)', symbol: '=' },
  { value: ORACLE_CONSTANTS.COMPARE_GREATER_OR_EQUAL, label: 'Greater or equal (>=)', symbol: '>=' },
  { value: ORACLE_CONSTANTS.COMPARE_LESS_OR_EQUAL, label: 'Less or equal (<=)', symbol: '<=' },
];

export function ResolvePriceFeedModal({
  marketId,
  isOpen,
  onClose,
  onResolve,
  isLoading,
}: ResolvePriceFeedModalProps) {
  const [price, setPrice] = useState('');
  const [threshold, setThreshold] = useState('');
  const [comparison, setComparison] = useState<number>(ORACLE_CONSTANTS.COMPARE_GREATER);
  const [error, setError] = useState('');

  const handleResolve = async () => {
    const priceValue = parseFloat(price);
    const thresholdValue = parseFloat(threshold);

    if (isNaN(priceValue) || priceValue <= 0) {
      setError('Please enter a valid price');
      return;
    }

    if (isNaN(thresholdValue) || thresholdValue <= 0) {
      setError('Please enter a valid threshold');
      return;
    }

    // Convert to u64 (assuming 8 decimals for price feeds)
    const priceMist = Math.round(priceValue * 100_000_000);
    const thresholdMist = Math.round(thresholdValue * 100_000_000);

    setError('');
    await onResolve({
      marketId,
      price: priceMist,
      threshold: thresholdMist,
      comparison,
    });
  };

  const handleClose = () => {
    setPrice('');
    setThreshold('');
    setComparison(ORACLE_CONSTANTS.COMPARE_GREATER);
    setError('');
    onClose();
  };

  const selectedComparison = COMPARISON_OPTIONS.find(c => c.value === comparison);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Resolve by Price Feed</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 font-medium">Price Feed Resolution</p>
            <p className="text-xs text-blue-700 mt-1">
              Resolve this market based on price feed data. The market resolves to YES if the
              condition is met, NO otherwise.
            </p>
          </div>

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Market ID:</span>
              <span className="font-mono">{marketId}</span>
            </div>
          </div>

          <Input
            label="Current Price"
            type="number"
            step="0.00000001"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g., 45000.50"
            hint="The current asset price from the price feed"
          />

          <Input
            label="Threshold Price"
            type="number"
            step="0.00000001"
            min="0"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            placeholder="e.g., 50000.00"
            hint="The target price to compare against"
          />

          <div>
            <label className="block text-sm font-medium text-[var(--gray-700)] mb-2">
              Comparison Type
            </label>
            <select
              value={comparison}
              onChange={(e) => setComparison(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-[var(--gray-300)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white"
            >
              {COMPARISON_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {price && threshold && (
            <div className="p-4 bg-[var(--gray-50)] rounded-lg text-center">
              <p className="text-sm text-[var(--gray-600)]">Resolution Preview:</p>
              <p className="text-lg font-mono mt-1">
                {price} {selectedComparison?.symbol} {threshold}
              </p>
              <p className="text-sm mt-2">
                Result:{' '}
                <span className={
                  eval(`${parseFloat(price)} ${selectedComparison?.symbol === '>=' ? '>=' : selectedComparison?.symbol === '<=' ? '<=' : selectedComparison?.symbol} ${parseFloat(threshold)}`)
                    ? 'text-green-600 font-bold'
                    : 'text-red-600 font-bold'
                }>
                  {eval(`${parseFloat(price)} ${selectedComparison?.symbol === '>=' ? '>=' : selectedComparison?.symbol === '<=' ? '<=' : selectedComparison?.symbol} ${parseFloat(threshold)}`)
                    ? 'YES'
                    : 'NO'}
                </span>
              </p>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleResolve} isLoading={isLoading}>
          Resolve Market
        </Button>
      </ModalFooter>
    </Modal>
  );
}

'use client';
import { useMarketplacePreferences } from './marketplace-preferences';

export default function MoneyDisplay({ amount, className }: { amount: number | string; className?: string }) {
  const { formatMoney } = useMarketplacePreferences();
  return <span className={className}>{formatMoney(amount)}</span>;
}

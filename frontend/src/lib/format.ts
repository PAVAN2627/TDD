/**
 * Formats a numeric amount in Indian Rupees (INR) using the en-IN locale
 * (e.g., 1499 -> "₹1,499", 1299.5 -> "₹1,299.50").
 */
export function formatINR(amount: number | string): string {
  const value = typeof amount === 'string' ? Number(amount) : amount;
  if (Number.isNaN(value)) {
    return '₹0';
  }
  const hasDecimals = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

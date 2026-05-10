const formatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  maximumFractionDigits: 0,
});

const detailedFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount, { detailed = false } = {}) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—';
  }
  return (detailed ? detailedFormatter : formatter).format(amount);
}

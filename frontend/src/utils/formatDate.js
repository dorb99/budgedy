import { format, parseISO } from 'date-fns';

export function formatDate(value, pattern = 'dd/MM/yyyy') {
  if (!value) return '';
  const date = typeof value === 'string' ? parseISO(value) : value;
  return format(date, pattern);
}

export function toIsoDate(date) {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const HEBREW_MONTHS = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];

export function hebrewMonthYear(date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return `${HEBREW_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

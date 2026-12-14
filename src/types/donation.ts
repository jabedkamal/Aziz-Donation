export type PaymentMethod =
  | 'bkash'
  | 'nagad'
  | 'rocket'
  | 'dbbl'
  | 'islami'
  | 'cash';

export interface Donation {
  id: string;
  donorName: string;
  isAnonymous: boolean;
  amount: number;
  method: PaymentMethod;
  reference: string;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bkash: 'বিকাশ (পার্সোনাল)',
  nagad: 'নগদ (পার্সোনাল)',
  rocket: 'রকেট (পার্সোনাল)',
  dbbl: 'ডাচ্-বাংলা ব্যাংক',
  islami: 'ইসলামী ব্যাংক',
  cash: 'সরাসরি / নগদ',
};

export const PAYMENT_METHOD_SHORT: Record<PaymentMethod, string> = {
  bkash: 'বিকাশ',
  nagad: 'নগদ',
  rocket: 'রকেট',
  dbbl: 'ডাচ্-বাংলা ব্যাংক',
  islami: 'ইসলামী ব্যাংক',
  cash: 'নগদ',
};

export const CAMPAIGN_INFO = {
  patientName: 'আজিজ',
  batch: 'এসএসসি ব্যাচ ২০১৩ (SSC Batch 2013)',
  condition: 'ব্লাড ক্যান্সার',
  posterPath: '/assets/aistudio/Messenger_creation_6EE24B5B-0D1C-408A-8DF4-0F3074C58710_47adcda0.jpeg',
  mobileBankingNumber: '01930-149040',
  mobileBankingRaw: '01930149040',
  contactNumber: '01930-149040',
  contactRaw: '01930149040',
  bankAccounts: [
    {
      id: 'dbbl',
      bankNameBn: 'ডাচ্-বাংলা ব্যাংক',
      bankNameEn: 'Dutch-Bangla Bank',
      accountName: 'Md. Jakir Hossain',
      accountNumber: '206 734 854 7657',
      accountNumberRaw: '2067348547657',
    },
    {
      id: 'islami',
      bankNameBn: 'ইসলামী ব্যাংক',
      bankNameEn: 'Islami Bank Bangladesh Limited',
      accountName: 'Md. Jakir Hossain',
      accountNumber: '2050 1610 2033 68117',
      accountNumberRaw: '20501610203368117',
    },
  ],
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatBDT(amount: number): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `৳ ${toBengaliDigits(formatted)}`;
}

export function formatBengaliDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return toBengaliDigits(isoDate);
  const [year, month, day] = parts;
  const months = [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ];
  const monthName = months[Number(month) - 1] ?? month;
  return `${toBengaliDigits(Number(day))} ${monthName} ${toBengaliDigits(year)}`;
}

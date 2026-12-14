import {
  Check,
  Copy,
  Download,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPAIGN_INFO,
  Donation,
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHOD_SHORT,
  PaymentMethod,
  formatBDT,
  formatBengaliDate,
  toBengaliDigits,
} from '../types/donation';

interface DonationWorkspaceProps {
  donations: Donation[];
  selectedMethodSignal: { method: PaymentMethod; nonce: number } | null;
  onAddDonation: (donation: Omit<Donation, 'id' | 'createdAt'>) => void;
  onUpdateDonation: (id: string, updates: Omit<Donation, 'id' | 'createdAt'>) => void;
  onDeleteDonation: (id: string) => void;
  onImportDonations: (items: Donation[]) => void;
}

const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000];

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DonationWorkspace({
  donations,
  selectedMethodSignal,
  onAddDonation,
  onUpdateDonation,
  onDeleteDonation,
  onImportDonations,
}: DonationWorkspaceProps) {
  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [donorName, setDonorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [activeMethod, setActiveMethod] = useState<PaymentMethod>('bkash');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (selectedMethodSignal) {
      setActiveMethod(selectedMethodSignal.method);
    }
  }, [selectedMethodSignal]);

  // Ledger filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod | 'bank'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'amount-desc' | 'amount-asc'>('newest');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalCollected = useMemo(
    () => donations.reduce((sum, item) => sum + item.amount, 0),
    [donations]
  );

  const filteredDonations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = donations.filter((item) => {
      if (methodFilter === 'bank') {
        if (item.method !== 'dbbl' && item.method !== 'islami') return false;
      } else if (methodFilter !== 'all' && item.method !== methodFilter) {
        return false;
      }

      if (!query) return true;
      const displayName = (item.isAnonymous ? 'নাম প্রকাশে অনিচ্ছুক' : item.donorName).toLowerCase();
      return (
        displayName.includes(query) ||
        item.donorName.toLowerCase().includes(query) ||
        item.reference.toLowerCase().includes(query) ||
        item.note.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
  }, [donations, searchQuery, methodFilter, sortBy]);

  const filteredTotal = useMemo(
    () => filteredDonations.reduce((sum, item) => sum + item.amount, 0),
    [filteredDonations]
  );

  const resetForm = () => {
    setEditingId(null);
    setDonorName('');
    setIsAnonymous(false);
    setAmountInput('');
    setActiveMethod('bkash');
    setReference('');
    setDate(getTodayISO());
    setNote('');
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedName = donorName.trim();
    if (!isAnonymous && trimmedName.length === 0) {
      setFormError('দাতার নাম লিখুন অথবা "নাম প্রকাশে অনিচ্ছুক" নির্বাচন করুন।');
      return;
    }

    const parsedAmount = Number(amountInput.replace(/[^0-9.]/g, ''));
    if (!parsedAmount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('অনুদানের সঠিক পরিমাণ (টাকা) উল্লেখ করুন।');
      return;
    }

    const payload: Omit<Donation, 'id' | 'createdAt'> = {
      donorName: isAnonymous ? 'নাম প্রকাশে অনিচ্ছুক' : trimmedName,
      isAnonymous,
      amount: Math.round(parsedAmount),
      method: activeMethod,
      reference: reference.trim(),
      date: date || getTodayISO(),
      note: note.trim(),
    };

    if (editingId) {
      onUpdateDonation(editingId, payload);
      setFormSuccess('অনুদানের তথ্য হালনাগাদ করা হয়েছে।');
    } else {
      onAddDonation(payload);
      setFormSuccess('অনুদানের তথ্য সফলভাবে তালিকায় যুক্ত হয়েছে।');
    }

    resetForm();
    window.setTimeout(() => setFormSuccess(null), 3500);
  };

  const startEditing = (item: Donation) => {
    setEditingId(item.id);
    setIsAnonymous(item.isAnonymous);
    setDonorName(item.isAnonymous ? '' : item.donorName);
    setAmountInput(String(item.amount));
    setActiveMethod(item.method);
    setReference(item.reference);
    setDate(item.date);
    setNote(item.note);
    setFormError(null);
    setFormSuccess(null);
    document.getElementById('record-donation')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopySummary = async () => {
    const lines = [
      `মানবিক আবেদন — বন্ধু আজিজের চিকিৎসা তহবিল (${CAMPAIGN_INFO.batch})`,
      `মোট সংগৃহীত অর্থ: ${formatBDT(totalCollected)} (${toBengaliDigits(donations.length)} জন দাতা)`,
      '',
      'দাতার তালিকা:',
      ...donations.map(
        (d, idx) =>
          `${toBengaliDigits(idx + 1)}. ${d.isAnonymous ? 'নাম প্রকাশে অনিচ্ছুক' : d.donorName} — ${formatBDT(d.amount)} (${PAYMENT_METHOD_SHORT[d.method]})`
      ),
      '',
      `সহযোগিতার মাধ্যম (বিকাশ/নগদ/রকেট পার্সোনাল): ${CAMPAIGN_INFO.mobileBankingNumber}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleExportCSV = () => {
    const headers = ['ক্রমিক', 'দাতার নাম', 'পরিমাণ (টাকা)', 'মাধ্যম', 'রেফারেন্স', 'তারিখ', 'মন্তব্য'];
    const rows = donations.map((d, i) => [
      String(i + 1),
      d.isAnonymous ? 'নাম প্রকাশে অনিচ্ছুক' : d.donorName,
      String(d.amount),
      PAYMENT_METHOD_LABELS[d.method],
      d.reference,
      d.date,
      d.note,
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aziz-fund-donors-${getTodayISO()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(donations, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aziz-fund-backup-${getTodayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setImportFeedback('সঠিক ব্যাকআপ ফাইল নির্বাচন করুন।');
          return;
        }
        const valid: Donation[] = parsed
          .filter(
            (item) =>
              item &&
              typeof item.amount === 'number' &&
              item.amount > 0 &&
              typeof item.donorName === 'string'
          )
          .map((item) => ({
            id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
            donorName: item.donorName,
            isAnonymous: Boolean(item.isAnonymous),
            amount: Math.round(item.amount),
            method: (item.method in PAYMENT_METHOD_LABELS
              ? item.method
              : 'bkash') as PaymentMethod,
            reference: typeof item.reference === 'string' ? item.reference : '',
            date: typeof item.date === 'string' ? item.date : getTodayISO(),
            note: typeof item.note === 'string' ? item.note : '',
            createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
          }));
        onImportDonations(valid);
        setImportFeedback(`${toBengaliDigits(valid.length)}টি অনুদানের তথ্য যুক্ত হয়েছে।`);
        window.setTimeout(() => setImportFeedback(null), 3500);
      } catch {
        setImportFeedback('ফাইলটি পড়া যায়নি।');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="bg-[#FBF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Record New Donation Form */}
          <div id="record-donation" className="lg:col-span-5">
            <div className="rounded-lg border border-[#E5DFD5] bg-white p-6">
              <div className="border-b border-[#E5DFD5] pb-4">
                <p className="text-xs font-semibold text-[#991B1B]">
                  {editingId ? 'তথ্য সংশোধন' : 'নতুন অনুদান নথিভুক্তি'}
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold text-[#1C1917] sm:text-2xl">
                  {editingId ? 'দাতার তথ্য হালনাগাদ করুন' : 'অনুদানের তথ্য যুক্ত করুন'}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] sm:text-sm">
                  অনুদান পাঠানোর পর দাতার নাম ও অর্থের পরিমাণ এখানে যুক্ত করলে তা নিচের
                  দাতার তালিকায় ও মোট হিসাবে যোগ হবে।
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="donor-name"
                      className="text-sm font-medium text-[#1C1917]"
                    >
                      দাতার নাম
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#57534E]">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="h-4 w-4 rounded border-[#D6CEBE] accent-[#991B1B]"
                      />
                      নাম প্রকাশে অনিচ্ছুক
                    </label>
                  </div>
                  <input
                    id="donor-name"
                    type="text"
                    disabled={isAnonymous}
                    value={isAnonymous ? 'নাম প্রকাশে অনিচ্ছুক' : donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="যেমন: মো. কামরুল হাসান (এসএসসি ২০১৩)"
                    maxLength={80}
                    className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#991B1B] focus:outline-none disabled:bg-[#F3EFE8] disabled:text-[#78716C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donation-amount"
                    className="text-sm font-medium text-[#1C1917]"
                  >
                    অনুদানের পরিমাণ (টাকা)
                  </label>
                  <div className="mt-1.5 flex items-center rounded-md border border-[#D6CEBE] bg-white focus-within:border-[#991B1B]">
                    <span className="border-r border-[#E5DFD5] bg-[#FBF9F5] px-3 py-2.5 font-mono text-sm font-semibold text-[#57534E]">
                      ৳
                    </span>
                    <input
                      id="donation-amount"
                      type="number"
                      min={1}
                      step={1}
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="1000"
                      className="w-full px-3.5 py-2.5 font-mono text-sm text-[#1C1917] tabular-nums placeholder:text-[#A8A29E] focus:outline-none"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PRESET_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAmountInput(String(amt))}
                        className={`rounded border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                          Number(amountInput) === amt
                            ? 'border-[#991B1B] bg-[#991B1B]/10 text-[#991B1B]'
                            : 'border-[#E5DFD5] bg-[#FBF9F5] text-[#57534E] hover:bg-[#EFECE6] hover:text-[#1C1917]'
                        }`}
                      >
                        {formatBDT(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="payment-method"
                      className="text-sm font-medium text-[#1C1917]"
                    >
                      অনুদানের মাধ্যম
                    </label>
                    <select
                      id="payment-method"
                      value={activeMethod}
                      onChange={(e) =>
                        setActiveMethod(e.target.value as PaymentMethod)
                      }
                      className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-white px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#991B1B] focus:outline-none"
                    >
                      {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(
                        (key) => (
                          <option key={key} value={key}>
                            {PAYMENT_METHOD_LABELS[key]}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="donation-date"
                      className="text-sm font-medium text-[#1C1917]"
                    >
                      তারিখ
                    </label>
                    <input
                      id="donation-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-white px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="donation-ref"
                    className="text-sm font-medium text-[#1C1917]"
                  >
                    নম্বরের শেষ ৪ ডিজিট / TrxID{' '}
                    <span className="text-xs font-normal text-[#78716C]">(ঐচ্ছিক)</span>
                  </label>
                  <input
                    id="donation-ref"
                    type="text"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="যেমন: শেষ ৪ ডিজিট 4821 অথবা TrxID"
                    maxLength={40}
                    className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#991B1B] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donation-note"
                    className="text-sm font-medium text-[#1C1917]"
                  >
                    দোয়া বা মন্তব্য{' '}
                    <span className="text-xs font-normal text-[#78716C]">(ঐচ্ছিক)</span>
                  </label>
                  <input
                    id="donation-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="যেমন: দ্রুত সুস্থতা কামনা করি"
                    maxLength={120}
                    className="mt-1.5 w-full rounded-md border border-[#D6CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#991B1B] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-md border border-[#991B1B]/30 bg-[#991B1B]/10 px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
                  >
                    {formError}
                  </p>
                )}

                {formSuccess && (
                  <p
                    role="status"
                    className="rounded-md border border-[#15803D]/30 bg-[#15803D]/10 px-3.5 py-2.5 text-xs font-medium text-[#15803D]"
                  >
                    {formSuccess}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#991B1B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7F1D1D] whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" />
                    {editingId ? 'পরিবর্তন সংরক্ষণ করুন' : 'তালিকায় যুক্ত করুন'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#D6CEBE] bg-white px-4 py-2.5 text-sm font-medium text-[#57534E] hover:bg-[#F3EFE8]"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Donor List & Total Ledger */}
          <div id="donors" className="lg:col-span-7">
            <div className="rounded-lg border border-[#E5DFD5] bg-white">
              <div className="border-b border-[#E5DFD5] p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#991B1B]">
                      স্বচ্ছ তহবিল বিবরণী
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#1C1917] sm:text-2xl">
                      দাতার তালিকা ও মোট অর্থের পরিমাণ
                    </h2>
                    <p className="mt-1 text-xs text-[#57534E] sm:text-sm tabular-nums">
                      মোট দাতা: {toBengaliDigits(donations.length)} জন · সর্বমোট সংগৃহীত:{' '}
                      <span className="font-semibold text-[#1C1917]">
                        {formatBDT(totalCollected)}
                      </span>
                    </p>
                  </div>

                  {/* Export & Share Utilities */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      disabled={donations.length === 0}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#EFECE6] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#15803D]" />
                          সামারি কপি হয়েছে
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          রিপোর্ট কপি
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleExportCSV}
                      disabled={donations.length === 0}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#EFECE6] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" />
                      CSV
                    </button>

                    <button
                      type="button"
                      onClick={handleExportJSON}
                      disabled={donations.length === 0}
                      title="ব্যাকআপ ডাউনলোড"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#EFECE6] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      ব্যাকআপ
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="আগের ব্যাকআপ ইমপোর্ট করুন"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#EFECE6] whitespace-nowrap"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      ইমপোর্ট
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportJSON}
                      className="hidden"
                    />
                  </div>
                </div>

                {importFeedback && (
                  <p className="mt-3 text-xs font-medium text-[#15803D]">
                    {importFeedback}
                  </p>
                )}

                {/* Search, Filter & Sort Controls */}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="দাতার নাম বা রেফারেন্স দিয়ে খুঁজুন..."
                      className="w-full rounded-md border border-[#D6CEBE] bg-[#FBF9F5] py-2 pr-3 pl-9 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#991B1B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="sort-donors" className="sr-only">
                      ক্রম
                    </label>
                    <select
                      id="sort-donors"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(
                          e.target.value as 'newest' | 'amount-desc' | 'amount-asc'
                        )
                      }
                      className="rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#991B1B] focus:outline-none"
                    >
                      <option value="newest">সর্বশেষ অনুদান</option>
                      <option value="amount-desc">বেশি থেকে কম পরিমাণ</option>
                      <option value="amount-asc">কম থেকে বেশি পরিমাণ</option>
                    </select>
                  </div>
                </div>

                {/* Method Filter Segmented Control */}
                <div className="mt-3 flex flex-wrap items-center gap-1 rounded-md bg-[#F3EFE8] p-1">
                  {(
                    [
                      { id: 'all', label: 'সবগুলো' },
                      { id: 'bkash', label: 'বিকাশ' },
                      { id: 'nagad', label: 'নগদ' },
                      { id: 'rocket', label: 'রকেট' },
                      { id: 'bank', label: 'ব্যাংক' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMethodFilter(tab.id)}
                      className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        methodFilter === tab.id
                          ? 'bg-white text-[#1C1917] shadow-xs'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ledger Content */}
              {donations.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="font-serif text-lg font-semibold text-[#1C1917]">
                    এখনো কোনো দাতার তথ্য যুক্ত করা হয়নি
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#57534E]">
                    বিকাশ, নগদ, রকেট বা ব্যাংক অ্যাকাউন্টে অনুদান পাঠানোর পর পাশের ফর্ম
                    ব্যবহার করে প্রথম দাতার নাম ও অর্থের পরিমাণ নথিভুক্ত করুন।
                  </p>
                </div>
              ) : filteredDonations.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-[#1C1917]">
                    খোঁজার সাথে মিলছে এমন কোনো তথ্য পাওয়া যায়নি।
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setMethodFilter('all');
                    }}
                    className="mt-3 text-xs font-semibold text-[#991B1B] hover:underline"
                  >
                    ফিল্টার রিসেট করুন
                  </button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-[#EFECE6]">
                    {filteredDonations.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-[#FBF9F5]/70 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-mono text-xs text-[#78716C] tabular-nums">
                              {toBengaliDigits(idx + 1)}.
                            </span>
                            <h3 className="truncate text-base font-semibold text-[#1C1917]">
                              {item.isAnonymous
                                ? 'নাম প্রকাশে অনিচ্ছুক'
                                : item.donorName}
                            </h3>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-5 text-xs text-[#57534E]">
                            <span>{PAYMENT_METHOD_SHORT[item.method]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatBengaliDate(item.date)}</span>
                            {item.reference && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">রেফ: {item.reference}</span>
                              </>
                            )}
                          </div>

                          {item.note && (
                            <p className="mt-1.5 pl-5 text-xs italic text-[#57534E]">
                              “{item.note}”
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-4 pl-5 sm:justify-end sm:pl-0">
                          <div className="font-serif text-lg font-bold text-[#1C1917] tabular-nums">
                            {formatBDT(item.amount)}
                          </div>

                          <div className="flex items-center gap-1">
                            {confirmDeleteId === item.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteDonation(item.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="rounded bg-[#991B1B] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#7F1D1D]"
                                >
                                  মুছুন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded border border-[#D6CEBE] px-2 py-1 text-xs text-[#57534E] hover:bg-[#F3EFE8]"
                                >
                                  না
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditing(item)}
                                  aria-label={`${item.donorName}-এর তথ্য সম্পাদনা`}
                                  title="সম্পাদনা করুন"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] transition-colors hover:bg-[#F3EFE8] hover:text-[#1C1917]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`${item.donorName}-এর তথ্য মুছুন`}
                                  title="মুছে ফেলুন"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] transition-colors hover:bg-[#991B1B]/10 hover:text-[#991B1B]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Ledger Footer Grand Total */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DFD5] bg-[#F3EFE8] px-6 py-4">
                    <div className="text-sm font-medium text-[#44403C]">
                      {filteredDonations.length !== donations.length
                        ? `প্রদর্শিত ${toBengaliDigits(filteredDonations.length)} জনের মোট`
                        : `সর্বমোট (${toBengaliDigits(donations.length)} জন দাতা)`}
                    </div>
                    <div className="font-serif text-xl font-bold text-[#991B1B] tabular-nums">
                      {formatBDT(filteredTotal)}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

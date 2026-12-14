import { useEffect, useMemo, useState } from 'react';
import { DonationWorkspace } from './components/DonationWorkspace';
import { Header } from './components/Header';
import { HeroAppeal } from './components/HeroAppeal';
import { PaymentMethods } from './components/PaymentMethods';
import { CAMPAIGN_INFO, Donation, PaymentMethod } from './types/donation';

const DONATIONS_STORAGE_KEY = 'aziz_fund_donations_v1';
const TARGET_STORAGE_KEY = 'aziz_fund_target_v1';
const DEFAULT_TARGET_AMOUNT = 500000;

function loadStoredDonations(): Donation[] {
  try {
    const raw = window.localStorage.getItem(DONATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredTarget(): number {
  try {
    const raw = window.localStorage.getItem(TARGET_STORAGE_KEY);
    if (!raw) return DEFAULT_TARGET_AMOUNT;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_TARGET_AMOUNT;
  } catch {
    return DEFAULT_TARGET_AMOUNT;
  }
}

export default function App() {
  const [donations, setDonations] = useState<Donation[]>(loadStoredDonations);
  const [targetAmount, setTargetAmount] = useState<number>(loadStoredTarget);
  const [selectedMethodSignal, setSelectedMethodSignal] = useState<{
    method: PaymentMethod;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(DONATIONS_STORAGE_KEY, JSON.stringify(donations));
    } catch {
      // Storage quota unavailable
    }
  }, [donations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TARGET_STORAGE_KEY, String(targetAmount));
    } catch {
      // Storage quota unavailable
    }
  }, [targetAmount]);

  const totalCollected = useMemo(
    () => donations.reduce((sum, item) => sum + item.amount, 0),
    [donations]
  );

  const handleAddDonation = (payload: Omit<Donation, 'id' | 'createdAt'>) => {
    const newDonation: Donation = {
      ...payload,
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
    };
    setDonations((prev) => [newDonation, ...prev]);
  };

  const handleUpdateDonation = (
    id: string,
    updates: Omit<Donation, 'id' | 'createdAt'>
  ) => {
    setDonations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDeleteDonation = (id: string) => {
    setDonations((prev) => prev.filter((item) => item.id !== id));
  };

  const handleImportDonations = (imported: Donation[]) => {
    setDonations((prev) => {
      const existingIds = new Set(prev.map((d) => d.id));
      const newOnes = imported.filter((d) => !existingIds.has(d.id));
      return [...newOnes, ...prev];
    });
  };

  const handleSelectMethodForForm = (method: PaymentMethod) => {
    setSelectedMethodSignal({ method, nonce: Date.now() });
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      <Header />

      <main>
        <HeroAppeal
          totalCollected={totalCollected}
          donorCount={donations.length}
          targetAmount={targetAmount}
          onUpdateTarget={setTargetAmount}
        />

        <PaymentMethods onSelectMethodForForm={handleSelectMethodForForm} />

        <DonationWorkspace
          donations={donations}
          selectedMethodSignal={selectedMethodSignal}
          onAddDonation={handleAddDonation}
          onUpdateDonation={handleUpdateDonation}
          onDeleteDonation={handleDeleteDonation}
          onImportDonations={handleImportDonations}
        />
      </main>

      <footer className="border-t border-[#E5DFD5] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[#57534E] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-semibold text-[#1C1917]">
              ধন্যবাদান্তে: {CAMPAIGN_INFO.batch}
            </p>
            <p className="mt-0.5 text-xs">
              আপনার দোয়া ও সহযোগিতাই পারে বন্ধু আজিজকে সুস্থ জীবনে ফিরিয়ে আনতে।
            </p>
          </div>
          <div className="text-xs sm:text-sm">
            যেকোনো প্রয়োজনে যোগাযোগ:{' '}
            <a
              href={`tel:${CAMPAIGN_INFO.contactRaw}`}
              className="font-mono font-semibold text-[#1C1917] hover:underline"
            >
              {CAMPAIGN_INFO.contactNumber}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

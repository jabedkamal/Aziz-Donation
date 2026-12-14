import { Check, Copy, Expand, HeartHandshake, Phone, Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { CAMPAIGN_INFO, formatBDT, toBengaliDigits } from '../types/donation';

interface HeroAppealProps {
  totalCollected: number;
  donorCount: number;
  targetAmount: number;
  onUpdateTarget: (newTarget: number) => void;
}

export function HeroAppeal({
  totalCollected,
  donorCount,
  targetAmount,
  onUpdateTarget,
}: HeroAppealProps) {
  const [posterZoomed, setPosterZoomed] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(targetAmount));

  const progressPercent =
    targetAmount > 0 ? Math.min(100, Math.round((totalCollected / targetAmount) * 100)) : 0;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CAMPAIGN_INFO.contactRaw);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetInput.replace(/[^0-9]/g, ''));
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateTarget(parsed);
    }
    setEditingTarget(false);
  };

  return (
    <section id="appeal" className="border-b border-[#E5DFD5] bg-[#FBF9F5]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Narrative Column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#991B1B] sm:text-sm">
                মানবিক আবেদন · এসএসসি ব্যাচ ২০১৩ · ফান্ড কালেকশন
              </p>

              <h1
                className="mt-4 font-serif text-3xl font-bold leading-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance' }}
              >
                ব্লাড ক্যান্সারে আক্রান্ত বন্ধু আজিজের পাশে দাঁড়ান
              </h1>

              <div className="mt-6 border-t border-[#E5DFD5] pt-6">
                <p className="max-w-2xl text-base leading-relaxed text-[#44403C] sm:text-lg">
                  আপনার সামান্য সহযোগিতা ও ভালোবাসাই পারে আজিজকে নতুন জীবন ফিরিয়ে দিতে।
                  আসুন, মানবতার হাত বাড়িয়ে দিই, অসহায় বন্ধুর পাশে দাঁড়াই।
                </p>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#57534E] sm:text-base">
                  আমাদের প্রিয় বন্ধু আজিজ বর্তমানে ব্লাড ক্যান্সারে আক্রান্ত হয়ে হাসপাতালে
                  চিকিৎসাধীন রয়েছে। তার জরুরি চিকিৎসার ব্যয়ভার বহনের জন্য এসএসসি ব্যাচ
                  ২০১৩-এর উদ্যোগে এই মানবিক তহবিল সংগ্রহ কার্যক্রম পরিচালিত হচ্ছে। নিচে
                  অনুদান পাঠানোর মাধ্যম এবং সংগৃহীত অর্থ ও দাতার তালিকা যুক্ত করা হয়েছে।
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#methods"
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#991B1B] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#7F1D1D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]"
                >
                  সহযোগিতার মাধ্যম দেখুন
                </a>
                <a
                  href="#record-donation"
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#D6CEBE] bg-white px-5 py-3 text-sm font-semibold text-[#1C1917] transition-colors duration-150 hover:bg-[#F3EFE8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
                >
                  দাতার তথ্য নথিভুক্ত করুন
                </a>
              </div>
            </div>

            {/* Live Collection Progress Box */}
            <div className="mt-10 rounded-lg border border-[#E5DFD5] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-[#57534E]">
                    সর্বমোট সংগৃহীত অর্থ
                  </span>
                  <div className="mt-1 font-serif text-3xl font-bold text-[#1C1917] tabular-nums sm:text-4xl">
                    {formatBDT(totalCollected)}
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  {editingTarget ? (
                    <form onSubmit={handleSaveTarget} className="flex items-center gap-2">
                      <label htmlFor="target-input" className="sr-only">
                        লক্ষ্যমাত্রা (টাকা)
                      </label>
                      <input
                        id="target-input"
                        type="number"
                        min={0}
                        value={targetInput}
                        onChange={(e) => setTargetInput(e.target.value)}
                        className="w-32 rounded border border-[#D6CEBE] px-2.5 py-1.5 text-sm text-[#1C1917] tabular-nums focus:border-[#991B1B] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded bg-[#1C1917] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#292524]"
                      >
                        সংরক্ষণ
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTarget(false)}
                        className="rounded border border-[#E5DFD5] px-2.5 py-1.5 text-xs text-[#57534E] hover:bg-[#F3EFE8]"
                      >
                        বাতিল
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div>
                        <span className="text-xs font-medium text-[#57534E]">
                          চিকিৎসা লক্ষ্যমাত্রা
                        </span>
                        <div className="text-base font-semibold text-[#1C1917] tabular-nums">
                          {targetAmount > 0 ? formatBDT(targetAmount) : 'নির্ধারিত নয়'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetInput(String(targetAmount));
                          setEditingTarget(true);
                        }}
                        title="লক্ষ্যমাত্রা পরিবর্তন করুন"
                        aria-label="লক্ষ্যমাত্রা পরিবর্তন করুন"
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E5DFD5] text-[#57534E] transition-colors hover:bg-[#F3EFE8] hover:text-[#1C1917]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {targetAmount > 0 && (
                <div className="mt-4">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                    <div
                      className="h-full rounded-full bg-[#991B1B] transition-transform duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#57534E] tabular-nums">
                    <span>অগ্রগতি: {toBengaliDigits(progressPercent)}%</span>
                    <span>মোট দাতা: {toBengaliDigits(donorCount)} জন</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Poster Image Frame */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E5DFD5] bg-white p-3">
              <div className="relative flex-1 overflow-hidden rounded border border-[#EFECE6] bg-[#F3EFE8]">
                {!imgError ? (
                  <img
                    src={CAMPAIGN_INFO.posterPath}
                    alt="ব্লাড ক্যান্সারে আক্রান্ত বন্ধু আজিজের মানবিক আবেদন ও ফান্ড কালেকশন পোস্টার"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full max-h-[540px] w-full object-contain object-center"
                  />
                ) : (
                  <div className="flex min-h-[380px] flex-col items-center justify-center p-6 text-center text-[#57534E]">
                    <HeartHandshake className="h-10 w-10 text-[#991B1B]" />
                    <p className="mt-3 text-sm font-medium text-[#1C1917]">
                      মানবিক আবেদন — বন্ধু আজিজের পাশে দাঁড়ান
                    </p>
                    <p className="mt-1 text-xs">এসএসসি ব্যাচ ২০১৩ · ফান্ড কালেকশন</p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 px-1">
                <span className="text-xs text-[#57534E]">
                  মূল আবেদনপত্র · সুস্থ অবস্থা ও বর্তমান চিকিৎসাধীন অবস্থা
                </span>
                {!imgError && (
                  <button
                    type="button"
                    onClick={() => setPosterZoomed(true)}
                    className="inline-flex items-center gap-1.5 rounded border border-[#E5DFD5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE8] whitespace-nowrap shrink-0"
                  >
                    <Expand className="h-3.5 w-3.5" />
                    বড় করে দেখুন
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Summary Strip Below Hero */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E5DFD5] bg-[#E5DFD5] sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white p-5">
            <div className="text-xs font-medium text-[#57534E]">মোট সংগৃহীত অর্থ</div>
            <div className="mt-1.5 font-serif text-2xl font-bold text-[#991B1B] tabular-nums">
              {formatBDT(totalCollected)}
            </div>
          </div>

          <div className="bg-white p-5">
            <div className="text-xs font-medium text-[#57534E]">অংশগ্রহণকারী দাতা</div>
            <div className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917] tabular-nums">
              {toBengaliDigits(donorCount)} জন
            </div>
          </div>

          <div className="bg-white p-5">
            <div className="text-xs font-medium text-[#57534E]">উদ্যোগ ও সমন্বয়</div>
            <div className="mt-1.5 text-lg font-semibold text-[#1C1917]">
              এসএসসি ব্যাচ ২০১৩
            </div>
          </div>

          <div className="bg-white p-5">
            <div className="text-xs font-medium text-[#57534E]">যেকোনো প্রয়োজনে যোগাযোগ</div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <a
                href={`tel:${CAMPAIGN_INFO.contactRaw}`}
                className="inline-flex items-center gap-1.5 font-mono text-base font-semibold text-[#1E3A8A] hover:underline tabular-nums"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {CAMPAIGN_INFO.contactNumber}
              </a>
              <button
                type="button"
                onClick={handleCopyPhone}
                aria-label="যোগাযোগের নম্বর কপি করুন"
                className="inline-flex items-center gap-1 rounded border border-[#E5DFD5] px-2 py-1 text-xs font-medium text-[#57534E] hover:bg-[#F3EFE8] hover:text-[#1C1917]"
              >
                {copiedPhone ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    কপি হয়েছে
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    কপি
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Poster Zoom Modal */}
      {posterZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="আবেদনপত্রের বড় ছবি"
          onClick={() => setPosterZoomed(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] max-w-3xl overflow-auto rounded-lg bg-white p-3"
          >
            <div className="mb-2 flex items-center justify-between border-b border-[#E5DFD5] pb-2">
              <span className="text-sm font-semibold text-[#1C1917]">
                আজিজের চিকিৎসার মানবিক আবেদনপত্র
              </span>
              <button
                type="button"
                onClick={() => setPosterZoomed(false)}
                aria-label="বন্ধ করুন"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5DFD5] text-[#1C1917] hover:bg-[#F3EFE8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={CAMPAIGN_INFO.posterPath}
              alt="আজিজের চিকিৎসার মানবিক আবেদনপত্র"
              referrerPolicy="no-referrer"
              className="mx-auto max-h-[80vh] w-auto rounded object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}

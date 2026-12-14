import { Building2, Check, Copy, Phone, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { CAMPAIGN_INFO, PaymentMethod } from '../types/donation';

interface PaymentMethodsProps {
  onSelectMethodForForm: (method: PaymentMethod) => void;
}

export function PaymentMethods({ onSelectMethodForForm }: PaymentMethodsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard write unavailable
    }
  };

  return (
    <section id="methods" className="border-b border-[#E5DFD5] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#991B1B] sm:text-sm">
            নতুন দান করার প্রয়োজনীয় তথ্য
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-[#1C1917] sm:text-3xl">
            অনুদান পাঠানোর মাধ্যমসমূহ
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#57534E] sm:text-base">
            নিচের মোবাইল ব্যাংকিং পার্সোনাল নম্বর অথবা ব্যাংক অ্যাকাউন্টের মাধ্যমে সরাসরি
            সহযোগিতা পাঠাতে পারবেন। যেকোনো তথ্যের জন্য যোগাযোগ করুন।
          </p>
        </div>

        {/* 3-Step Donation Guide */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-y border-[#E5DFD5] py-6 md:grid-cols-3 md:gap-8">
          <div>
            <div className="text-xs font-semibold text-[#991B1B]">০১. মাধ্যম নির্বাচন</div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
              বিকাশ, নগদ, রকেট পার্সোনাল নম্বর অথবা ডাচ্-বাংলা ও ইসলামী ব্যাংক অ্যাকাউন্টে
              আপনার সামর্থ্য অনুযায়ী অনুদান পাঠান।
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#991B1B]">০২. রেফারেন্স উল্লেখ</div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
              মোবাইল ব্যাংকিংয়ে Send Money করার সময় রেফারেন্স ঘরে{' '}
              <span className="font-mono font-semibold text-[#1C1917]">Aziz</span> লিখে
              দিতে পারেন।
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#991B1B]">০৩. তথ্য নথিভুক্তি</div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
              পাঠানোর পর নিচের ফর্মে দাতার নাম ও পরিমাণ যুক্ত করুন অথবা{' '}
              <span className="font-mono font-semibold text-[#1C1917]">
                {CAMPAIGN_INFO.contactNumber}
              </span>{' '}
              নম্বরে যোগাযোগ করুন।
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Mobile Banking Personal Card */}
          <div className="flex flex-col justify-between rounded-lg border border-[#E5DFD5] bg-[#FBF9F5] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#991B1B]">
                  মোবাইল ব্যাংকিং (পার্সোনাল)
                </span>
                <Smartphone className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
              </div>

              <h3 className="mt-2 font-serif text-xl font-bold text-[#1C1917]">
                বিকাশ · নগদ · রকেট
              </h3>
              <p className="mt-1 text-sm text-[#57534E]">
                bKash / Nagad / Rocket (Personal — Send Money)
              </p>

              <div className="mt-6 rounded-md border border-[#E5DFD5] bg-white p-4">
                <div className="text-xs font-medium text-[#57534E]">পার্সোনাল নম্বর</div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-2xl font-semibold tracking-tight text-[#1C1917] tabular-nums sm:text-3xl">
                    {CAMPAIGN_INFO.mobileBankingNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('mobile', CAMPAIGN_INFO.mobileBankingRaw)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#EFECE6] whitespace-nowrap shrink-0"
                  >
                    {copiedId === 'mobile' ? (
                      <>
                        <Check className="h-4 w-4 text-[#15803D]" />
                        কপি হয়েছে
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        নম্বর কপি করুন
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#E5DFD5] pt-5">
              <div className="text-xs font-medium text-[#57534E]">
                পাঠানোর পর দ্রুত ফর্মে যুক্ত করুন:
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    { id: 'bkash', label: 'বিকাশে পাঠিয়েছি' },
                    { id: 'nagad', label: 'নগদে পাঠিয়েছি' },
                    { id: 'rocket', label: 'রকেটে পাঠিয়েছি' },
                  ] as const
                ).map((item) => (
                  <a
                    key={item.id}
                    href="#record-donation"
                    onClick={() => onSelectMethodForForm(item.id)}
                    className="inline-flex min-h-10 items-center rounded-md border border-[#D6CEBE] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#991B1B] hover:text-[#991B1B] whitespace-nowrap shrink-0"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bank Account Cards */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1E3A8A]">
                ব্যাংক অ্যাকাউন্ট (Bank Account)
              </span>
              <Building2 className="h-5 w-5 text-[#1E3A8A]" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {CAMPAIGN_INFO.bankAccounts.map((bank) => (
                <div
                  key={bank.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E5DFD5] bg-[#FBF9F5] p-5"
                >
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#1C1917]">
                      {bank.bankNameBn}
                    </h3>
                    <p className="text-xs text-[#57534E]">{bank.bankNameEn}</p>

                    <dl className="mt-5 space-y-3 border-t border-[#E5DFD5] pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-[#57534E]">Account Name</dt>
                        <dd className="mt-0.5 font-semibold text-[#1C1917]">
                          {bank.accountName}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-xs text-[#57534E]">A/C No</dt>
                        <dd className="mt-1 font-mono text-base font-semibold tracking-wide text-[#1C1917] tabular-nums">
                          {bank.accountNumber}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E5DFD5] pt-4">
                    <button
                      type="button"
                      onClick={() => handleCopy(bank.id, bank.accountNumberRaw)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#EFECE6] whitespace-nowrap shrink-0"
                    >
                      {copiedId === bank.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#15803D]" />
                          কপি হয়েছে
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          অ্যাকাউন্ট কপি
                        </>
                      )}
                    </button>
                    <a
                      href="#record-donation"
                      onClick={() =>
                        onSelectMethodForForm(bank.id === 'dbbl' ? 'dbbl' : 'islami')
                      }
                      className="inline-flex min-h-10 items-center rounded-md px-3 py-2 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/10 whitespace-nowrap shrink-0"
                    >
                      তথ্য যুক্ত করুন
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Contact Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E5DFD5] bg-[#F3EFE8] px-5 py-4">
              <div>
                <div className="text-sm font-semibold text-[#1C1917]">
                  যেকোনো প্রয়োজনে সরাসরি যোগাযোগ করুন
                </div>
                <div className="mt-0.5 text-xs text-[#57534E]">
                  ধন্যবাদান্তে: {CAMPAIGN_INFO.batch}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${CAMPAIGN_INFO.contactRaw}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#1C1917] px-4 py-2 font-mono text-sm font-semibold text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0 tabular-nums"
                >
                  <Phone className="h-4 w-4" />
                  {CAMPAIGN_INFO.contactNumber}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

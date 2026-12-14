import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '#appeal', label: 'মানবিক আবেদন' },
    { href: '#methods', label: 'অনুদান মাধ্যম' },
    { href: '#record-donation', label: 'তথ্য যোগ করুন' },
    { href: '#donors', label: 'দাতার তালিকা' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD5] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#appeal"
          className="font-serif text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#991B1B]"
        >
          আজিজের চিকিৎসা তহবিল
        </a>

        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden items-center gap-7 text-sm font-medium text-[#57534E] md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#991B1B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#methods"
            className="hidden rounded-md bg-[#991B1B] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#7F1D1D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B] sm:inline-flex"
          >
            দান করুন
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E5DFD5] bg-white text-[#1C1917] transition-colors hover:bg-[#F3EFE8] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#E5DFD5] bg-[#FBF9F5] px-4 py-4 md:hidden">
          <nav aria-label="মোবাইল নেভিগেশন" className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-base font-medium text-[#1C1917] hover:text-[#991B1B]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#methods"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 inline-flex min-h-11 items-center justify-center rounded-md bg-[#991B1B] px-4 py-2.5 text-sm font-semibold text-white"
            >
              দান করুন
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

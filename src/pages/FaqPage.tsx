import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_SECTIONS } from '../data/catalogData';
import { useStore } from '../context/StoreContext';

export const FaqPage: React.FC = () => {
  const { brand } = useStore();
  const [openKey, setOpenKey] = useState<string>('0-0');

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-16 text-[#FAF7F2]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Guest Guide
          </span>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-base text-[#B5ABA2]">
            Everything you need to know about ordering, Lahore delivery zones, pickup, payments, cancellations, and catering at {brand.name}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-12">
          {FAQ_SECTIONS.map((section, sIdx) => (
            <div key={section.category}>
              <h2 className="border-b border-[#E4DDD2] pb-3 font-display text-2xl font-semibold text-[#1C1714]">
                {section.category}
              </h2>
              <div className="divide-y divide-[#E4DDD2]">
                {section.items.map((item, iIdx) => {
                  const key = `${sIdx}-${iIdx}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenKey(isOpen ? '' : key)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-[#C88A2E] cursor-pointer"
                      >
                        <span className="text-base font-semibold text-[#1C1714]">{item.q}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#635951] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#B84A24]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-5 pr-8 text-sm leading-relaxed text-[#635951]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

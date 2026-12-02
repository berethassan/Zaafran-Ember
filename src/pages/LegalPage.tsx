import React from 'react';
import { useStore } from '../context/StoreContext';

export type LegalDocType = 'privacy' | 'terms' | 'refund';

export const LegalPage: React.FC<{ docType: LegalDocType }> = ({ docType }) => {
  const { brand } = useStore();

  const titles: Record<LegalDocType, string> = {
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    refund: 'Refund & Cancellation Policy',
  };

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-14 text-[#FAF7F2]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Legal &amp; Compliance
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold">{titles[docType]}</h1>
          <p className="mt-2 text-sm text-[#B5ABA2]">
            Entity: {brand.legalEntityPlaceholder} · Jurisdiction: Lahore, Punjab, Pakistan
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-sm leading-relaxed text-[#635951] sm:px-6 lg:px-8">
        <div className="border border-[#C88A2E]/60 bg-[#C88A2E]/10 p-4 text-xs text-[#1C1714]">
          <strong>Legal Review Notice:</strong> This policy template contains structured draft clauses prepared for {brand.name}. Final legal business registration details, tax numbers, and statutory wording should be reviewed by qualified counsel in Pakistan prior to commercial launch.
        </div>

        {docType === 'privacy' && (
          <>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">1. Information Collected</h2>
            <p>
              When you place an order or submit a catering inquiry, we collect your name, Pakistani mobile number, delivery address in Lahore, optional email address, and order preferences strictly to fulfill your meal preparation, dispatch, and customer support requests.
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">2. Order Privacy &amp; Security</h2>
            <p>
              Order tracking requires both your Order Reference and a secure verification token or matching customer phone number so private address and contact details remain protected from unauthorized lookup.
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">3. Contact for Data Requests</h2>
            <p>
              You may request updates or removal of your saved account details by contacting {brand.email}.
            </p>
          </>
        )}

        {docType === 'terms' && (
          <>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">1. Ordering &amp; Pricing</h2>
            <p>
              All menu prices are stated in Pakistani Rupees (PKR). Final order totals—including zone-based Lahore delivery fees, validated promotional discounts, and applicable taxes if configured—are verified on our server at the time of checkout.
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">2. Delivery &amp; Pickup</h2>
            <p>
              Estimated delivery times depend on kitchen volume, weather, and traffic conditions within Lahore. Customers must provide an accessible mobile number for rider coordination.
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">3. Availability</h2>
            <p>
              Menu items and portion sizes are subject to daily ingredient availability. Should an item become unavailable after submission, our kitchen desk will contact you promptly to substitute or adjust your order.
            </p>
          </>
        )}

        {docType === 'refund' && (
          <>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">1. Order Cancellations</h2>
            <p>
              Orders may be cancelled without charge prior to kitchen confirmation or preparation start by calling {brand.phoneDisplay} or messaging our WhatsApp desk with your Order Reference. Once fresh cooking or charcoal grilling has begun, cancellations may not be eligible for full refund.
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">2. Quality &amp; Missing Items</h2>
            <p>
              If an order arrives damaged, incorrect, or missing an item, notify us within 45 minutes of delivery with your Order Reference so we can arrange a prompt replacement or adjustment.
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">3. Digital Payment Refunds</h2>
            <p>
              Verified digital payments eligible for refund are processed back through the originating bank transfer or payment channel within standard Pakistani banking timelines (typically 5–7 business days, subject to gateway rules).
            </p>
          </>
        )}
      </section>
    </div>
  );
};

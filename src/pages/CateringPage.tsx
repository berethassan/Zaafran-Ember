import React, { useState } from 'react';
import { Briefcase, Calendar, CheckCircle2, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validatePakistaniPhone } from '../config/brandConfig';
import { MEDIA_LIBRARY } from '../config/mediaLibrary';
import { submitInquiryToFirestore } from '../services/firestoreService';
import { Button } from '../components/ui/Button';
import { FoodImage } from '../components/ui/FoodImage';

export const CateringPage: React.FC = () => {
  const { brand } = useStore();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    eventType: 'Family Dawat / Gathering',
    eventDate: '',
    guestCount: '30–50 Guests',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!form.name.trim() || !validatePakistaniPhone(form.phone)) {
      setStatusMessage({
        type: 'error',
        text: 'Please provide your name and a valid Pakistani mobile number (e.g., 0300 1234567 or +92 300 1234567).',
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiryToFirestore({
        type: 'catering',
        name: form.name,
        phone: form.phone,
        email: form.email,
        eventDate: form.eventDate,
        guestCount: form.guestCount,
        message: `[${form.eventType}] ${form.message.trim()}`,
      });
      setStatusMessage({
        type: 'success',
        text: 'Thank you. Your catering inquiry has been recorded and our Lahore events desk will contact you shortly.',
      });
      setForm({
        name: '',
        phone: '',
        email: '',
        eventType: 'Family Dawat / Gathering',
        eventDate: '',
        guestCount: '30–50 Guests',
        message: '',
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Unable to submit inquiry right now. Please message us on WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-16 text-[#FAF7F2] lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
              Catering &amp; Events · {brand.city}
            </span>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-tight [text-wrap:balance]">
              Biryani degs, live BBQ stations &amp; executive meal boxes.
            </h1>
            <p className="text-base leading-relaxed text-[#B5ABA2]">
              From corporate boardroom lunches and university society events to home dawats, nikah dinners, and birthday celebrations across Lahore.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Briefcase,
              title: 'Corporate & Office Catering',
              desc: 'Individually sealed biryani/pulao boxes, BBQ platters, and team lunch spreads delivered on schedule.',
            },
            {
              icon: Users,
              title: 'Family Gatherings & Dawats',
              desc: 'Bulk copper handis of Chicken Dum Biryani, Yakhni Pulao, Karahi, and Seekh Kebab trays for 15 to 200+ guests.',
            },
            {
              icon: Calendar,
              title: 'Birthdays & Private Events',
              desc: 'Tailored menus with appetizers, live-coal BBQ platters, Mint Margaritas, and Shahi Kheer.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="border border-[#E4DDD2] bg-[#F1ECE3] p-6">
                <Icon className="h-5 w-5 text-[#B84A24]" aria-hidden="true" />
                <h2 className="mt-4 font-display text-xl font-semibold text-[#1C1714]">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#635951]">{card.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <FoodImage
              src={MEDIA_LIBRARY.bbqPlatter.src}
              alt={MEDIA_LIBRARY.bbqPlatter.alt}
              aspectClass="aspect-[4/3]"
              className="border border-[#E4DDD2]"
            />
            <div className="border border-[#E4DDD2] bg-white p-6">
              <h3 className="font-display text-lg font-semibold text-[#1C1714]">
                What to include in your inquiry
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#635951]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5942]" />
                  <span>Estimated guest count and preferred event date</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5942]" />
                  <span>Dish preferences (Biryani, Pulao, BBQ Platters, Karahi, Drinks)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A5942]" />
                  <span>Lahore venue locality &amp; boxed vs. chafing-dish setup</span>
                </li>
              </ul>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 border border-[#E4DDD2] bg-white p-6 sm:p-8 lg:col-span-7"
          >
            <h2 className="font-display text-2xl font-semibold text-[#1C1714]">
              Request a Catering Quote
            </h2>

            {statusMessage && (
              <div
                role="status"
                className={`border px-4 py-3 text-sm ${
                  statusMessage.type === 'success'
                    ? 'border-[#4A5942] bg-[#4A5942]/10 text-[#1C1714]'
                    : 'border-[#B84A24] bg-[#B84A24]/10 text-[#9A3B1A]'
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Mobile / WhatsApp (+92) *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0300 1234567"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.pk"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Event Type
                </label>
                <select
                  value={form.eventType}
                  onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                >
                  <option>Family Dawat / Gathering</option>
                  <option>Corporate Lunch / Seminar</option>
                  <option>Birthday / Private Celebration</option>
                  <option>Bulk Deg / Tray Order</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Preferred Event Date
                </label>
                <input
                  type="date"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Estimated Guest Count
                </label>
                <select
                  value={form.guestCount}
                  onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                >
                  <option>15–30 Guests</option>
                  <option>30–50 Guests</option>
                  <option>50–100 Guests</option>
                  <option>100–250 Guests</option>
                  <option>250+ Guests</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                Menu Preferences &amp; Lahore Venue Area *
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share preferred dishes, spice preferences, and delivery locality in Lahore..."
                className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Submitting Inquiry...' : 'Submit Catering Inquiry'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
};

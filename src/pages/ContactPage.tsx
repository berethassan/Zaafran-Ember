import React, { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validatePakistaniPhone } from '../config/brandConfig';
import { submitInquiryToFirestore } from '../services/firestoreService';
import { Button } from '../components/ui/Button';

export const ContactPage: React.FC = () => {
  const { brand } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!form.name.trim() || !validatePakistaniPhone(form.phone) || !form.message.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter your name, a valid Pakistani mobile number, and your message.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiryToFirestore({
        type: 'contact',
        name: form.name,
        phone: form.phone,
        email: form.email,
        message: form.message,
      });
      setFeedback({
        type: 'success',
        text: 'Message sent. Our Lahore guest relations team will reply shortly.',
      });
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Unable to submit message right now. Please contact us via WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-16 text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Contact &amp; Location
          </span>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold">
            Visit or reach our Lahore kitchen
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#B5ABA2]">
            Questions about an active order, pickup timing, allergens, or private dining? Reach us directly by phone, WhatsApp, or the message desk below.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#E4DDD2] bg-[#F1ECE3] p-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#B84A24]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1714]">Lahore Kitchen Address</h2>
                  <p className="mt-1 text-sm text-[#635951]">{brand.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-[#B84A24]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1714]">Opening Hours</h2>
                  <p className="mt-1 text-sm text-[#635951]">
                    {brand.openingHours.days}: {brand.openingHours.hours}
                  </p>
                  <p className="mt-0.5 text-xs text-[#635951]">{brand.openingHours.fridayNote}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-[#B84A24]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1714]">Telephone</h2>
                  <a href={`tel:${brand.phoneRaw}`} className="mt-1 block text-sm text-[#635951] hover:text-[#1C1714]">
                    {brand.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-[#B84A24]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#1C1714]">Email</h2>
                  <a href={`mailto:${brand.email}`} className="mt-1 block text-sm text-[#635951] hover:text-[#1C1714]">
                    {brand.email}
                  </a>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={`https://wa.me/${brand.whatsappRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#161311] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#B84A24]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E0A43B]" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="border border-[#E4DDD2] bg-white p-6">
              <h3 className="font-display text-lg font-semibold text-[#1C1714]">
                Google Maps &amp; Pin
              </h3>
              <p className="mt-2 text-sm text-[#635951]">{brand.mapEmbedNote}</p>
              <div className="mt-4 flex h-44 items-center justify-center border border-dashed border-[#E4DDD2] bg-[#FAF7F2] p-4 text-center text-xs text-[#635951]">
                Lahore Storefront Map Frame · Ready for final Google Maps coordinates in Admin Settings
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 border border-[#E4DDD2] bg-white p-6 sm:p-8 lg:col-span-7"
          >
            <h2 className="font-display text-2xl font-semibold text-[#1C1714]">
              Send Us a Message
            </h2>

            {feedback && (
              <div
                role="status"
                className={`border px-4 py-3 text-sm ${
                  feedback.type === 'success'
                    ? 'border-[#4A5942] bg-[#4A5942]/10 text-[#1C1714]'
                    : 'border-[#B84A24] bg-[#B84A24]/10 text-[#9A3B1A]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Phone Number (+92) *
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

            <div>
              <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                Message *
              </label>
              <textarea
                rows={5}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can we help?"
                className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Message'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
};

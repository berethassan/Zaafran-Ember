import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Leaf, ShieldCheck, Utensils } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MEDIA_LIBRARY } from '../config/mediaLibrary';
import { Button } from '../components/ui/Button';
import { FoodImage } from '../components/ui/FoodImage';
import { Reveal } from '../components/ui/MotionPrimitives';

export const AboutPage: React.FC = () => {
  const { brand } = useStore();
  const navigate = useNavigate();

  return (
    <div className="bg-[#FAF7F2]">
      {/* Header Band */}
      <section className="bg-[#161311] py-16 text-[#FAF7F2] lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
              About {brand.name}
            </span>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-tight [text-wrap:balance]">
              Rooted in Lahori hospitality, built for modern dining.
            </h1>
            <p className="text-base leading-relaxed text-[#B5ABA2]">
              {brand.name} is a contemporary Pakistani kitchen based in {brand.city}, dedicated to the dishes that anchor every gathering: aromatic saffron dum biryani, comforting yakhni pulao, charcoal-seared BBQ, and sizzling iron-wok chicken karahi.
            </p>
          </div>
        </div>
      </section>

      {/* Story & Food Philosophy */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <FoodImage
              src={MEDIA_LIBRARY.chickenPulao.src}
              alt={MEDIA_LIBRARY.chickenPulao.alt}
              aspectClass="aspect-[4/3]"
              className="border border-[#E4DDD2]"
            />
          </div>
          <div className="space-y-6 lg:col-span-6">
            <Reveal>
              <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
                Our Culinary Philosophy
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1C1714]">
                Every spice has a moment; every vessel has a purpose.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#635951]">
                Rather than offering an unfocused, sprawling menu, our kitchen concentrates on Pakistani staples executed with discipline. Biryani is layered in heavy copper pots and sealed on slow dum so steam finishes the rice evenly. Pulao begins with hours-long bone broth extraction. BBQ is marinated overnight and finished strictly over natural wood charcoal.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#635951]">
                Whether you are ordering a single weekday lunch box, hosting family over a grand BBQ platter, or picking up dinner on your way home in Lahore, the standard remains identical: fresh preparation, balanced spice, and clean packaging.
              </p>
            </Reveal>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="mt-16 grid gap-8 border-t border-[#E4DDD2] pt-16 md:grid-cols-2">
          <div className="border border-[#E4DDD2] bg-[#F1ECE3] p-8">
            <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
              Mission
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1714]">
              Consistency on every plate and delivery doorstep
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#635951]">
              To serve authentic Pakistani rice, charcoal BBQ, and karahi dishes prepared with verified Zabiha Halal ingredients, transparent PKR pricing, and dependable direct-to-guest service across Lahore.
            </p>
          </div>

          <div className="border border-[#E4DDD2] bg-[#F1ECE3] p-8">
            <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
              Vision
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1714]">
              Elevating everyday Pakistani food culture
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#635951]">
              To set a refined modern benchmark for Pakistani cuisine—where heritage cooking techniques, warm hospitality, and seamless digital ordering work hand in hand.
            </p>
          </div>
        </div>

        {/* Ingredient & Cooking Standards */}
        <div className="mt-16">
          <h2 className="font-display text-3xl font-semibold text-[#1C1714]">
            Ingredient &amp; Preparation Standards
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Leaf,
                title: 'Extra-Long Basmati',
                text: 'Aged super-kernel basmati rice chosen for slender elongation and non-sticky grain separation.',
              },
              {
                icon: Utensils,
                title: 'Whole-Spice Roasting',
                text: 'Cardamom, star anise, black pepper, and cumin dry-roasted and ground in small kitchen batches.',
              },
              {
                icon: Flame,
                title: 'Acacia Wood Charcoal',
                text: 'No gas-grill shortcuts for BBQ skewers—only live embers for natural smoky char.',
              },
              {
                icon: ShieldCheck,
                title: 'Kitchen Hygiene',
                text: 'Separate prep surfaces for raw marinades, fresh chutneys, and cooked rice dishes.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="border border-[#E4DDD2] bg-white p-6">
                  <Icon className="h-5 w-5 text-[#B84A24]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#1C1714]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#635951]">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DDD2] pt-10">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#1C1714]">
              Taste the craft for yourself
            </h3>
            <p className="mt-1 text-sm text-[#635951]">
              Explore today’s menu or place a direct order for delivery or pickup in Lahore.
            </p>
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="primary" onClick={() => navigate('/order')}>
              Order Online
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/menu')}>
              View Menu
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

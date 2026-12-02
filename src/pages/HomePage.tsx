import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Flame, MapPin, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { GALLERY_ASSETS, MEDIA_LIBRARY } from '../config/mediaLibrary';
import { Button } from '../components/ui/Button';
import { DishCard } from '../components/ui/DishCard';
import { FoodImage } from '../components/ui/FoodImage';
import { Reveal, StaggerItem } from '../components/ui/MotionPrimitives';

export const HomePage: React.FC = () => {
  const { brand, categories, menuItems, openDishModal } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const navigate = useNavigate();

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ['0%', '12%']);

  const displayedDishes = useMemo(() => {
    const active = menuItems.filter((item) => item.isAvailable);
    if (selectedCategory === 'all') {
      const featured = active.filter((item) => item.isFeatured || item.isBestseller);
      return (featured.length >= 6 ? featured : active).slice(0, 6);
    }
    return active.filter((item) => item.categorySlug === selectedCategory).slice(0, 6);
  }, [menuItems, selectedCategory]);

  return (
    <div>
      {/* 1. HERO SECTION (Dark Charcoal Editorial Split with Parallax & Floating Crest) */}
      <section ref={heroRef} className="relative overflow-hidden bg-[#161311] text-[#FAF7F2]">
        {/* Subtle rotating Mughal octagonal geometric motif */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          animate={{ rotate: 360 }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 opacity-[0.06]"
        >
          <polygon
            points="100,8 165,35 192,100 165,165 100,192 35,165 8,100 35,35"
            fill="none"
            stroke="#E0A43B"
            strokeWidth="1.5"
          />
          <polygon
            points="100,26 152,48 174,100 152,152 100,174 48,152 26,100 48,48"
            fill="none"
            stroke="#B84A24"
            strokeWidth="1"
          />
        </motion.svg>

        <div className="mx-auto grid max-w-7xl lg:grid-cols-12 lg:items-stretch">
          <div className="relative z-10 flex flex-col justify-center px-4 py-14 sm:px-6 lg:col-span-6 lg:px-8 lg:py-20">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs tracking-widest text-[#E0A43B] uppercase">
                <span>{brand.city}, {brand.country}</span>
                <span aria-hidden="true">·</span>
                <span
                  lang="ur"
                  dir="rtl"
                  className="text-sm font-normal normal-case tracking-normal text-[#FAF7F2]/80"
                  style={{ fontFamily: 'var(--font-urdu)' }}
                >
                  {brand.urduTitle}
                </span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[clamp(2.35rem,4.4vw,3.9rem)] font-semibold leading-[1.08] tracking-tight text-[#FAF7F2] [text-wrap:balance]"
              >
                Saffron-layered dum biryani &amp; live charcoal BBQ, crafted for Lahore.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-xl text-base leading-relaxed text-[#B5ABA2]"
              >
                {brand.name} brings together slow-steamed super-kernel basmati, fragrant yakhni pulao, ember-seared tikka, and iron-wok chicken karahi—prepared fresh per order for home delivery or kitchen pickup.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/order')}
                >
                  <span>Order Now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="dark"
                  size="lg"
                  onClick={() => navigate('/menu')}
                >
                  Explore Full Menu
                </Button>
              </motion.div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#332B26] pt-6 text-xs text-[#B5ABA2]">
                <span>Aged Basmati Rice</span>
                <span aria-hidden="true">·</span>
                <span>Live Acacia Charcoal</span>
                <span aria-hidden="true">·</span>
                <span>Cash on Delivery &amp; Pickup</span>
              </div>
            </motion.div>
          </div>

          <div className="relative min-h-[300px] overflow-hidden lg:col-span-6 lg:min-h-[580px]">
            <motion.div style={{ y: heroImageY }} className="h-full w-full">
              <FoodImage
                src={MEDIA_LIBRARY.heroBiryani.src}
                alt={MEDIA_LIBRARY.heroBiryani.alt}
                aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full"
                className="h-full w-full scale-[1.06]"
                loading="eager"
              />
            </motion.div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161311]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#161311]/45 lg:via-transparent" />
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE DISHES & POPULAR CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-[#E4DDD2] pb-8 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
                Signature Kitchen Selection
              </span>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,2.8vw,2.5rem)] font-semibold leading-tight text-[#1C1714] [text-wrap:balance]">
                From the copper dum pot &amp; charcoal pit
              </h2>
            </div>

            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B84A24] hover:text-[#9A3B1A] whitespace-nowrap"
            >
              <span>View complete menu ({menuItems.length} dishes)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {/* Animated Interactive Category Tabs with layoutId indicator */}
        <div
          role="tablist"
          aria-label="Filter signature dishes by category"
          className="mt-8 flex flex-wrap gap-2"
        >
          {[
            { slug: 'all', name: 'Bestsellers & Signatures' },
            ...categories.filter((c) => c.isActive).slice(0, 5),
          ].map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`relative min-h-[40px] border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#161311] text-[#FAF7F2]'
                    : 'border-[#E4DDD2] bg-[#F1ECE3] text-[#1C1714] hover:border-[#161311]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="home-category-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#161311]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedDishes.map((dish, idx) => (
            <StaggerItem key={dish.id} index={idx}>
              <DishCard dish={dish} onSelect={openDishModal} />
            </StaggerItem>
          ))}
        </div>
      </section>

      {/* 3. CULINARY PHILOSOPHY & WHY CHOOSE US */}
      <section className="border-y border-[#332B26] bg-[#161311] text-[#FAF7F2]">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-12 lg:items-stretch">
          <div className="overflow-hidden lg:col-span-6">
            <FoodImage
              src={MEDIA_LIBRARY.kitchenCraft.src}
              alt={MEDIA_LIBRARY.kitchenCraft.alt}
              aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full"
              className="h-full w-full"
            />
          </div>

          <div className="flex flex-col justify-center px-4 py-14 sm:px-6 lg:col-span-6 lg:px-12 lg:py-20">
            <Reveal>
              <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
                Kitchen Philosophy
              </span>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,2.8vw,2.5rem)] font-semibold leading-tight text-[#FAF7F2] [text-wrap:balance]">
                Respecting time, spice, and live fire.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#B5ABA2]">
                Great Pakistani cooking cannot be rushed. From whole-spice roasting and patient yakhni extraction to high-heat iron-wok searing, every stage is guided by aroma and texture rather than shortcuts.
              </p>

              <div className="mt-8 space-y-6 border-t border-[#332B26] pt-8">
                <div className="flex items-start gap-4">
                  <UtensilsCrossed className="mt-1 h-5 w-5 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#FAF7F2]">
                      Single-Origin Aged Basmati &amp; Hand-Ground Masala
                    </h3>
                    <p className="mt-1 text-sm text-[#B5ABA2]">
                      Long-grain rice steamed with steeped Kashmiri saffron, whole cardamom, and caramelized shallots.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Flame className="mt-1 h-5 w-5 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#FAF7F2]">
                      Live Hardwood Charcoal &amp; Iron-Wok Karahi
                    </h3>
                    <p className="mt-1 text-sm text-[#B5ABA2]">
                      Tikka, malai boti, and seekh kebabs are skewed and roasted over glowing embers for clean smoky depth.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#E0A43B]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#FAF7F2]">
                      Sealed Delivery Packaging Across Lahore
                    </h3>
                    <p className="mt-1 text-sm text-[#B5ABA2]">
                      Tamper-evident thermal containers keep biryanis hot and chutneys crisp from kitchen to table.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button type="button" variant="primary" onClick={() => navigate('/about')}>
                  Read Our Story
                </Button>
                <Button type="button" variant="dark" onClick={() => navigate('/experience')}>
                  View Kitchen Gallery
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. GALLERY PREVIEW & LAHORE LOCATION / ORDERING CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
                At The Table
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1C1714]">
                A glimpse inside our kitchen
              </h2>
            </div>
            <Link
              to="/experience"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B84A24] hover:text-[#9A3B1A]"
            >
              <span>Explore full gallery</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_ASSETS.slice(0, 3).map((asset, idx) => (
            <StaggerItem key={asset.id} index={idx}>
              <Link
                to="/experience"
                data-cursor="view"
                className="group block overflow-hidden border border-[#E4DDD2] bg-[#F1ECE3] transition-shadow hover:shadow-md"
              >
                <FoodImage
                  src={asset.src}
                  alt={asset.alt}
                  aspectClass="aspect-[4/3]"
                  imgClassName="group-hover:scale-[1.04]"
                />
                <div className="p-4">
                  <p className="text-xs font-semibold text-[#9A3B1A]">{asset.category}</p>
                  <p className="mt-1 text-sm font-medium text-[#1C1714]">{asset.caption}</p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </div>

        {/* Location, Hours & Final Ordering CTA */}
        <Reveal className="mt-16">
          <div className="grid gap-8 border border-[#E4DDD2] bg-[#F1ECE3] p-8 lg:grid-cols-12 lg:items-center lg:p-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
                Lahore Delivery &amp; Pickup
              </span>
              <h2 className="font-display text-3xl font-semibold text-[#1C1714] [text-wrap:balance]">
                Ready for dinner tonight, or planning a weekend dawat?
              </h2>
              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 text-sm text-[#1C1714]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A24]" aria-hidden="true" />
                  <span>{brand.address}</span>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-[#1C1714]">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A24]" aria-hidden="true" />
                  <span>
                    {brand.openingHours.days} · {brand.openingHours.hours}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Button type="button" variant="primary" size="lg" onClick={() => navigate('/order')}>
                Start Online Order
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => navigate('/catering')}>
                Catering Inquiry
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

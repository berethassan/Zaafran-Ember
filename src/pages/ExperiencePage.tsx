import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ASSETS, MEDIA_LIBRARY } from '../config/mediaLibrary';
import { FoodImage } from '../components/ui/FoodImage';
import { Reveal, StaggerItem } from '../components/ui/MotionPrimitives';

export const ExperiencePage: React.FC = () => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight')
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ASSETS.length));
      if (e.key === 'ArrowLeft')
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ASSETS.length) % GALLERY_ASSETS.length
        );
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex]);

  const activeAsset = lightboxIndex !== null ? GALLERY_ASSETS[lightboxIndex] : null;

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-16 text-[#FAF7F2] lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
              Our Experience
            </span>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-tight [text-wrap:balance]">
              Fire, steam, and the rhythm of an open Lahori kitchen.
            </h1>
            <p className="text-base leading-relaxed text-[#B5ABA2]">
              Step behind the counter—from charcoal skewers turning over red embers to hand-hammered degs releasing saffron steam at service time.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <FoodImage
              src={MEDIA_LIBRARY.kitchenCraft.src}
              alt={MEDIA_LIBRARY.kitchenCraft.alt}
              aspectClass="aspect-[16/9]"
              className="border border-[#E4DDD2]"
            />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Reveal>
              <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
                Kitchen Craft
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1C1714]">
                Three dedicated stations working in concert
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#635951]">
                Our kitchen divides preparation across three specialized stations: the Dum &amp; Yakhni Hearth for biryani and pulao, the Charcoal Grill Pit for tikka, malai boti, and seekh kebabs, and the Iron Karahi Line where tomato-ginger gravies are seared fresh to order.
              </p>
              <p className="text-sm leading-relaxed text-[#635951]">
                For dine-in guests and takeaway visitors alike, the atmosphere balances warm architectural timber, dark stone textures, and the unmistakable aroma of toasted spices.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="mt-20 border-t border-[#E4DDD2] pt-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold tracking-widest text-[#9A3B1A] uppercase">
                Food &amp; Kitchen Gallery
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1C1714]">
                Select any photograph to inspect full detail
              </h2>
            </div>
            <p className="text-xs text-[#635951]">Click an image to open interactive lightbox</p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY_ASSETS.map((asset, index) => (
              <StaggerItem key={asset.id} index={index}>
                <button
                  type="button"
                  data-cursor="view"
                  onClick={() => setLightboxIndex(index)}
                  className="group block w-full border border-[#E4DDD2] bg-white text-left transition-all hover:-translate-y-0.5 hover:border-[#C88A2E] hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#C88A2E] cursor-pointer"
                >
                  <FoodImage
                    src={asset.src}
                    alt={asset.alt}
                    aspectClass="aspect-[4/3]"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                  <div className="p-4">
                    <span className="text-xs font-semibold text-[#9A3B1A]">{asset.category}</span>
                    <p className="mt-1 text-sm font-medium text-[#1C1714]">{asset.caption}</p>
                  </div>
                </button>
              </StaggerItem>
            ))}
          </div>
        </div>
      </section>

      {activeAsset && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161311]/90 p-4 backdrop-blur-xs"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl border border-[#332B26] bg-[#161311] text-[#FAF7F2]"
          >
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center bg-[#161311]/80 text-[#FAF7F2] hover:bg-[#B84A24] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <FoodImage
              src={activeAsset.src}
              alt={activeAsset.alt}
              aspectClass="aspect-[16/10]"
              loading="eager"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#332B26] px-6 py-4">
              <div>
                <span className="text-xs font-semibold text-[#E0A43B]">{activeAsset.category}</span>
                <p className="mt-0.5 text-sm text-[#FAF7F2]">{activeAsset.caption}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + GALLERY_ASSETS.length) % GALLERY_ASSETS.length)
                  }
                  className="flex h-10 w-10 items-center justify-center border border-[#332B26] text-[#FAF7F2] hover:border-[#E0A43B] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="font-mono text-xs text-[#B5ABA2] tabular-nums">
                  {lightboxIndex + 1} / {GALLERY_ASSETS.length}
                </span>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ASSETS.length)}
                  className="flex h-10 w-10 items-center justify-center border border-[#332B26] text-[#FAF7F2] hover:border-[#E0A43B] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

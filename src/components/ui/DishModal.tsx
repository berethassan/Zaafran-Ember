import React, { useEffect, useState } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DishAddon } from '../../types/restaurant';
import { useStore } from '../../context/StoreContext';
import { formatPkr } from '../../config/brandConfig';
import { FoodImage } from './FoodImage';
import { Button } from './Button';

const SPICE_OPTIONS = ['Mild', 'Medium', 'Lahori Spicy'];

export const DishModal: React.FC = () => {
  const { activeDishModal, closeDishModal, addToCart } = useStore();
  const [selectedVariationId, setSelectedVariationId] = useState<string>('');
  const [spicePreference, setSpicePreference] = useState<string>('Medium');
  const [selectedAddons, setSelectedAddons] = useState<DishAddon[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (activeDishModal) {
      setSelectedVariationId(activeDishModal.variations[0]?.id ?? 'standard');
      setSpicePreference(
        activeDishModal.spiceLevel === 'Not Applicable' ? 'Standard' : activeDishModal.spiceLevel
      );
      setSelectedAddons([]);
      setQuantity(1);
      setNotes('');
    }
  }, [activeDishModal]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeDishModal) closeDishModal();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeDishModal, closeDishModal]);

  if (!activeDishModal) return null;

  const activeVariation =
    activeDishModal.variations.find((v) => v.id === selectedVariationId) ?? {
      id: 'standard',
      label: activeDishModal.portionLabel,
      pricePkr: activeDishModal.basePricePkr,
    };

  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.pricePkr, 0);
  const totalUnitPkr = activeVariation.pricePkr + addonsTotal;
  const lineTotalPkr = totalUnitPkr * quantity;

  const toggleAddon = (addon: DishAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#161311]/70 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-modal-title"
        onClick={closeDishModal}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative grid max-h-[90vh] w-full max-w-3xl overflow-hidden border border-[#E4DDD2] bg-[#FAF7F2] shadow-2xl md:grid-cols-12"
        >
          <button
            type="button"
            onClick={closeDishModal}
            aria-label="Close dish details"
            className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center bg-[#161311]/80 text-[#FAF7F2] transition-colors hover:bg-[#B84A24] focus-visible:outline-2 focus-visible:outline-[#C88A2E] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="md:col-span-5">
            <FoodImage
              src={activeDishModal.imageUrl}
              alt={activeDishModal.name}
              aspectClass="aspect-[4/3] md:aspect-auto md:h-full"
              loading="eager"
            />
          </div>

          <div className="flex max-h-[70vh] flex-col justify-between overflow-y-auto p-6 md:col-span-7 md:max-h-[90vh]">
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#635951]">
                  <span className="font-semibold text-[#9A3B1A]">
                    {activeDishModal.categoryName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDishModal.portionLabel}</span>
                </div>
                <h2
                  id="dish-modal-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#1C1714]"
                >
                  {activeDishModal.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#635951]">
                  {activeDishModal.description}
                </p>
                {activeDishModal.ingredients.length > 0 && (
                  <p className="mt-2 text-xs text-[#635951]">
                    <span className="font-semibold text-[#1C1714]">Key Ingredients:</span>{' '}
                    {activeDishModal.ingredients.join(', ')}
                  </p>
                )}
              </div>

              {activeDishModal.variations.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold tracking-wider text-[#1C1714] uppercase">
                    Select Portion
                  </span>
                  <div className="mt-2 grid gap-2">
                    {activeDishModal.variations.map((v) => {
                      const active = v.id === activeVariation.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariationId(v.id)}
                          className={`flex min-h-[42px] items-center justify-between border px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                            active
                              ? 'border-[#B84A24] bg-[#B84A24]/5 font-semibold text-[#1C1714]'
                              : 'border-[#E4DDD2] bg-white text-[#1C1714] hover:border-[#635951]'
                          }`}
                        >
                          <span>
                            {v.label}
                            {v.portionWeight ? (
                              <span className="ml-2 text-xs font-normal text-[#635951]">
                                ({v.portionWeight})
                              </span>
                            ) : null}
                          </span>
                          <span className="font-mono text-xs font-semibold tabular-nums">
                            {formatPkr(v.pricePkr)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeDishModal.spiceLevel !== 'Not Applicable' && (
                <div>
                  <span className="block text-xs font-semibold tracking-wider text-[#1C1714] uppercase">
                    Spice Preference
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SPICE_OPTIONS.map((sp) => {
                      const active = spicePreference === sp;
                      return (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setSpicePreference(sp)}
                          className={`min-h-[38px] border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'border-[#161311] bg-[#161311] text-[#FAF7F2]'
                              : 'border-[#E4DDD2] bg-white text-[#1C1714] hover:border-[#161311]'
                          }`}
                        >
                          {sp}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeDishModal.addons.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold tracking-wider text-[#1C1714] uppercase">
                    Optional Accompaniments
                  </span>
                  <div className="mt-2 space-y-2">
                    {activeDishModal.addons.map((addon) => {
                      const checked = selectedAddons.some((a) => a.id === addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon)}
                          className={`flex min-h-[40px] w-full items-center justify-between border px-3.5 py-2 text-sm transition-colors cursor-pointer ${
                            checked
                              ? 'border-[#4A5942] bg-[#4A5942]/8 text-[#1C1714]'
                              : 'border-[#E4DDD2] bg-white text-[#1C1714] hover:border-[#635951]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`flex h-4 w-4 items-center justify-center border ${
                                checked
                                  ? 'border-[#4A5942] bg-[#4A5942] text-white'
                                  : 'border-[#635951]'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span>{addon.label}</span>
                          </span>
                          <span className="font-mono text-xs text-[#635951] tabular-nums">
                            +{formatPkr(addon.pricePkr)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="dish-kitchen-notes"
                  className="block text-xs font-semibold tracking-wider text-[#1C1714] uppercase"
                >
                  Kitchen Instructions (Optional)
                </label>
                <input
                  id="dish-kitchen-notes"
                  type="text"
                  maxLength={140}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Less oil, extra ginger, no onion"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1C1714] placeholder:text-[#635951]/60 focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DDD2] pt-4">
              <div className="inline-flex items-center border border-[#E4DDD2] bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center text-[#1C1714] hover:bg-[#F1ECE3] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[2.5rem] text-center font-mono text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  className="flex h-11 w-11 items-center justify-center text-[#1C1714] hover:bg-[#F1ECE3] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                type="button"
                variant="primary"
                disabled={!activeDishModal.isAvailable}
                onClick={() =>
                  addToCart({
                    dish: activeDishModal,
                    variationId: activeVariation.id,
                    spicePreference,
                    addons: selectedAddons,
                    quantity,
                    notes,
                  })
                }
                className="flex-1 sm:flex-initial"
              >
                Add to Bag · <span className="font-mono tabular-nums">{formatPkr(lineTotalPkr)}</span>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

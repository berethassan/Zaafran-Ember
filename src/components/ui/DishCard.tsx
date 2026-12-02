import React from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { MenuItem } from '../../types/restaurant';
import { formatPkr } from '../../config/brandConfig';
import { FoodImage } from './FoodImage';

interface DishCardProps {
  dish: MenuItem;
  onSelect: (dish: MenuItem) => void;
}

export const DishCard: React.FC<DishCardProps> = ({ dish, onSelect }) => {
  const lowestPrice =
    dish.variations.length > 0
      ? Math.min(...dish.variations.map((v) => v.pricePkr))
      : dish.basePricePkr;

  return (
    <motion.article
      data-cursor="dish"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex h-full flex-col border border-[#E4DDD2] bg-[#FAF7F2] transition-colors duration-200 hover:border-[#C88A2E]/70 hover:shadow-lg"
    >
      <button
        type="button"
        onClick={() => onSelect(dish)}
        className="relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#C88A2E] cursor-pointer"
      >
        <FoodImage
          src={dish.imageUrl}
          alt={dish.name}
          aspectClass="aspect-[4/3]"
          imgClassName="group-hover:scale-[1.05]"
        />
        {!dish.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#161311]/70">
            <span className="border border-[#FAF7F2]/40 px-3 py-1 text-xs font-medium tracking-wider text-[#FAF7F2] uppercase">
              Currently Unavailable
            </span>
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#635951]">
            <span className="font-medium text-[#9A3B1A]">{dish.categoryName}</span>
            {dish.spiceLevel !== 'Not Applicable' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dish.spiceLevel}</span>
              </>
            )}
            {dish.isBestseller && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#1C1714]">House Favorite</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(dish)}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#C88A2E] cursor-pointer"
          >
            <h3 className="font-display text-lg font-semibold leading-snug text-[#1C1714] transition-colors group-hover:text-[#B84A24]">
              {dish.name}
            </h3>
          </button>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#635951]">
            {dish.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E4DDD2] pt-4">
          <div className="min-w-0">
            <span className="block font-mono text-sm font-semibold text-[#1C1714] tabular-nums">
              {dish.variations.length > 1 ? `From ${formatPkr(lowestPrice)}` : formatPkr(lowestPrice)}
            </span>
            <span className="block truncate text-xs text-[#635951]">{dish.portionLabel}</span>
          </div>

          <motion.button
            type="button"
            disabled={!dish.isAvailable}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(dish)}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-sm bg-[#161311] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors duration-150 hover:bg-[#B84A24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A2E] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-90" aria-hidden="true" />
            <span>{dish.isAvailable ? 'Customize' : 'Sold Out'}</span>
          </motion.button>
        </div>
      </div>

      {/* Subtle bottom accent sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-[#B84A24] transition-transform duration-300 ease-out group-hover:scale-x-100"
      />
    </motion.article>
  );
};

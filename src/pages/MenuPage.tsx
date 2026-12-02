import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { DishCard } from '../components/ui/DishCard';
import { StaggerItem } from '../components/ui/MotionPrimitives';

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'name';

export const MenuPage: React.FC = () => {
  const { categories, menuItems, openDishModal } = useStore();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [spiceFilter, setSpiceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortMode>('featured');

  const filteredDishes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list = menuItems.filter((item) => {
      if (activeCategory !== 'all' && item.categorySlug !== activeCategory) return false;
      if (spiceFilter !== 'all' && item.spiceLevel !== spiceFilter) return false;
      if (query) {
        const match =
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.ingredients.some((ing) => ing.toLowerCase().includes(query));
        if (!match) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.basePricePkr - b.basePricePkr;
      if (sortBy === 'price-desc') return b.basePricePkr - a.basePricePkr;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return Number(b.isBestseller) - Number(a.isBestseller) || Number(b.isFeatured) - Number(a.isFeatured);
    });

    return list;
  }, [menuItems, activeCategory, spiceFilter, searchQuery, sortBy]);

  const tabOptions = [
    { slug: 'all', label: `All Categories (${menuItems.length})` },
    ...categories.filter((c) => c.isActive).map((c) => ({ slug: c.slug, label: c.name })),
  ];

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-14 text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Full Culinary Menu · PKR
          </span>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold">
            Biryani, Pulao, Charcoal BBQ &amp; Karahi
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#B5ABA2]">
            Select any dish to choose your portion size, spice preference, and fresh accompaniments.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[#E4DDD2] pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#635951]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search biryani, malai boti, karahi, lassi..."
              aria-label="Search menu dishes"
              className="min-h-[44px] w-full border border-[#E4DDD2] bg-white pr-4 pl-10 text-sm text-[#1C1714] placeholder:text-[#635951]/70 focus:border-[#C88A2E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#635951]" aria-hidden="true" />
              <label htmlFor="spice-filter" className="sr-only">
                Filter by spice level
              </label>
              <select
                id="spice-filter"
                value={spiceFilter}
                onChange={(e) => setSpiceFilter(e.target.value)}
                className="min-h-[42px] border border-[#E4DDD2] bg-white px-3 text-xs font-medium text-[#1C1714] focus:border-[#C88A2E] focus:outline-none"
              >
                <option value="all">All Spice Levels</option>
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Lahori Spicy">Lahori Spicy</option>
              </select>
            </div>

            <div>
              <label htmlFor="sort-filter" className="sr-only">
                Sort dishes
              </label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="min-h-[42px] border border-[#E4DDD2] bg-white px-3 text-xs font-medium text-[#1C1714] focus:border-[#C88A2E] focus:outline-none"
              >
                <option value="featured">Sort: Featured &amp; Bestsellers</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div role="tablist" aria-label="Menu categories" className="mt-6 flex flex-wrap gap-2">
          {tabOptions.map((tab) => {
            const active = activeCategory === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.slug)}
                className={`relative min-h-[40px] border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#161311] text-[#FAF7F2]'
                    : 'border-[#E4DDD2] bg-[#F1ECE3] text-[#1C1714] hover:border-[#161311]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="menu-category-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#161311]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {filteredDishes.length === 0 ? (
          <div className="mt-12 border border-[#E4DDD2] bg-[#F1ECE3] p-12 text-center">
            <p className="font-display text-xl font-semibold text-[#1C1714]">
              No dishes matched your filter
            </p>
            <p className="mt-2 text-sm text-[#635951]">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                setSpiceFilter('all');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center border border-[#161311] px-4 py-2 text-xs font-semibold text-[#1C1714] hover:bg-[#161311] hover:text-[#FAF7F2] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDishes.map((dish, idx) => (
              <StaggerItem key={dish.id} index={idx}>
                <DishCard dish={dish} onSelect={openDishModal} />
              </StaggerItem>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

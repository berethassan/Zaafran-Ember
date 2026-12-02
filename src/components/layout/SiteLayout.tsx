import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CartDrawer } from '../ui/CartDrawer';
import { DishModal } from '../ui/DishModal';
import { InteractiveCursor } from '../ui/InteractiveCursor';

export const SiteLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toastMessage } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1C1714]">
      <InteractiveCursor />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <DishModal />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 border border-[#C88A2E]/50 bg-[#161311] px-4 py-3 text-xs font-medium text-[#FAF7F2] shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#E0A43B]" aria-hidden="true" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

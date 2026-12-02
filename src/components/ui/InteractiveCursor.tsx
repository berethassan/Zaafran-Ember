import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

type CursorMode = 'default' | 'pointer' | 'dish' | 'view' | 'hidden';

export const InteractiveCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const arrowX = useSpring(rawX, { stiffness: 760, damping: 42, mass: 0.25 });
  const arrowY = useSpring(rawY, { stiffness: 760, damping: 42, mass: 0.25 });

  const ringX = useSpring(rawX, { stiffness: 240, damping: 28, mass: 0.6 });
  const ringY = useSpring(rawY, { stiffness: 240, damping: 28, mass: 0.6 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-active');

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible((prev) => (prev ? prev : true));

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        return;
      }

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        setMode('hidden');
        return;
      }
      if (target.closest('[data-cursor="dish"]')) {
        setMode('dish');
        return;
      }
      if (target.closest('[data-cursor="view"]')) {
        setMode('view');
        return;
      }
      if (target.closest('button, a, [role="button"], [role="tab"], [data-cursor="pointer"]')) {
        setMode('pointer');
        return;
      }
      setMode('default');
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [rawX, rawY]);

  if (!enabled || !visible || mode === 'hidden') return null;

  const isAction = mode !== 'default';
  const badgeText = mode === 'dish' ? 'Customize' : mode === 'view' ? 'Inspect' : '';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Trailing saffron orbital ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: pressed ? 0.78 : isAction ? 1.45 : 1,
          opacity: isAction ? 0.9 : 0.45,
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 h-9 w-9 rounded-full border border-[#C88A2E]/70 bg-[#C88A2E]/5"
      />

      {/* Crisp interactive arrow pointer */}
      <motion.div
        style={{
          x: arrowX,
          y: arrowY,
        }}
        animate={{
          scale: pressed ? 0.84 : isAction ? 1.08 : 1,
          rotate: isAction ? -8 : 0,
        }}
        transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 flex items-start gap-2"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_2px_6px_rgba(22,19,17,0.35)]"
        >
          <path
            d="M3.5 2.5L20.5 11.2L12.6 13.7L9.8 21.3L3.5 2.5Z"
            fill={isAction ? '#B84A24' : '#161311'}
            stroke="#FAF7F2"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="6.8" cy="6.2" r="1.2" fill="#E0A43B" />
        </svg>

        {badgeText && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            className="mt-3 bg-[#161311] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#FAF7F2] shadow-md whitespace-nowrap border border-[#C88A2E]/40"
          >
            {badgeText}
          </motion.span>
        )}
      </motion.div>
    </div>
  );
};

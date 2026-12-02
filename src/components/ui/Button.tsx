import React from 'react';
import { HTMLMotionProps, motion } from 'motion/react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'dark' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#B84A24] text-[#FAF7F2] hover:bg-[#9A3B1A] border border-transparent shadow-xs',
  secondary:
    'bg-[#F1ECE3] text-[#1C1714] hover:bg-[#E4DDD2] border border-[#DFD7CA]',
  outline:
    'bg-transparent text-[#1C1714] border border-[#1C1714]/25 hover:border-[#1C1714] hover:bg-[#1C1714]/5',
  dark:
    'bg-[#161311] text-[#FAF7F2] hover:bg-[#2A221E] border border-[#332B26]',
  ghost:
    'bg-transparent text-[#1C1714] hover:bg-[#1C1714]/5 border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-xs font-semibold tracking-wide',
  md: 'min-h-[44px] px-6 py-2.5 text-sm font-semibold tracking-wide',
  lg: 'min-h-[48px] px-7 py-3 text-sm font-semibold tracking-wide',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...props
}) => {
  return (
    <motion.button
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1.5 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A2E] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </motion.button>
  );
};

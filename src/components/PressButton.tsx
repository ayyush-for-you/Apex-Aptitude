import { motion, type HTMLMotionProps } from 'framer-motion';

interface PressButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

const VARIANT_CLASSES: Record<NonNullable<PressButtonProps['variant']>, string> = {
  primary: 'liquid-glass-selected text-white hover:bg-white/25',
  secondary: 'liquid-glass text-white/90 hover:bg-white/10',
  danger: 'bg-[#F43F5E]/85 hover:bg-[#F43F5E] text-white border border-white/20',
  ghost: 'bg-transparent hover:bg-white/10 text-white/85 border border-white/15',
};

export function PressButton({
  variant = 'primary',
  className = '',
  disabled,
  children,
  ...rest
}: PressButtonProps) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

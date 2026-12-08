import { motion } from 'motion/react';

export default function LoadingSpinner({ label = 'Loading', small = false }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-moss" role="status" aria-label={label}>
      <motion.span className={`block rounded-full border-2 border-moss/20 border-t-moss ${small ? 'h-4 w-4' : 'h-6 w-6'}`} animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
      <span>{label}</span>
    </span>
  );
}

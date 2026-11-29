'use client';
import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export const num = (s: string) => Number(s.replace(/\D/g, '')) || 0;
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="bg" className="fixed inset-0 z-40 bg-wine/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div key="sheet" className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90dvh] max-w-md overflow-y-auto rounded-t-[2rem] bg-cream p-5 pb-8 shadow-pink"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 320 }}>
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-bubble/50" />
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-berry">{title}</h2>
              <button onClick={onClose} className="rounded-full bg-blush p-2" aria-label="Cerrar"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function MoneyInput({ value, onChange, placeholder = '$ 0', autoFocus, className = '' }: { value: number; onChange: (n: number) => void; placeholder?: string; autoFocus?: boolean; className?: string }) {
  return (
    <input inputMode="numeric" autoFocus={autoFocus} placeholder={placeholder} value={value ? value.toLocaleString('es-AR') : ''} onChange={(e) => onChange(num(e.target.value))}
      className={`w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 text-lg font-semibold outline-none focus:border-hot ${className}`} />
  );
}

export function Btn({ children, onClick, disabled, soft, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; soft?: boolean; className?: string }) {
  return (
    <motion.button whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }} onClick={onClick} disabled={disabled}
      className={`flex w-full items-center justify-center gap-2 rounded-3xl px-5 py-4 text-lg font-bold disabled:opacity-40 ${soft ? 'bg-blush text-berry' : 'bg-gradient-to-r from-bubble to-hot text-white shadow-pink'} ${className}`}>
      {children}
    </motion.button>
  );
}

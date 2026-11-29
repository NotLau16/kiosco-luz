'use client';
import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';

export const num = (s: string) => Number(s.replace(/\D/g, '')) || 0;
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-4">
      <div className="fixed inset-0 bg-wine/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative z-10 max-h-[88dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-[2rem] bg-cream p-5 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-pink md:rounded-[2rem] md:pb-6"
        initial={{ y: 48, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.18, ease: 'easeOut' }}>
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-bubble/50 md:hidden" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-berry">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush" aria-label="Cerrar"><X size={18} /></button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function MoneyInput({ value, onChange, placeholder = '$ 0', autoFocus, className = '' }: { value: number; onChange: (n: number) => void; placeholder?: string; autoFocus?: boolean; className?: string }) {
  return (
    <input type="text" inputMode="numeric" enterKeyHint="done" autoFocus={autoFocus} placeholder={placeholder} value={value ? value.toLocaleString('es-AR') : ''} onChange={(e) => onChange(num(e.target.value))}
      className={`w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 text-lg font-semibold outline-none focus:border-hot ${className}`} />
  );
}

export function SearchBox({ value, onChange, placeholder, className = '' }: {
  value: string; onChange: (v: string) => void; placeholder: string; className?: string;
}) {
  return (
    <div className={`flex min-h-[48px] items-center gap-2 rounded-3xl bg-white px-4 py-2.5 shadow-pink ${className}`}>
      <Search size={18} className="shrink-0 text-bubble" />
      <input type="search" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full min-w-0 bg-transparent text-base outline-none [&::-webkit-search-cancel-button]:hidden" />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Limpiar búsqueda"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blush text-berry">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function Btn({ children, onClick, disabled, soft, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; soft?: boolean; className?: string }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }} onClick={onClick} disabled={disabled}
      className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-3xl px-5 py-3.5 text-base font-bold disabled:opacity-40 sm:text-lg ${soft ? 'bg-blush text-berry' : 'bg-gradient-to-r from-bubble to-hot text-white shadow-pink'} ${className}`}>
      {children}
    </motion.button>
  );
}

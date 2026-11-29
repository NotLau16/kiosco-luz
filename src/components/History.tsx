'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Sale, money, signedMoney, hm } from '@/lib/store';
import { CatSticker } from './Cats';

const BADGE = {
  cash: ['💵 Efectivo', 'bg-emerald-100 text-emerald-700'],
  transfer: ['📱 Transferencia', 'bg-sky-100 text-sky-700'],
  mixed: ['💵+📱 Mixto', 'bg-purple-100 text-purple-700'],
} as const;

export default function History({ sales, onDelete }: { sales: Sale[]; onDelete: (id: string) => void }) {
  const [conf, setConf] = useState<string | null>(null);
  if (!sales.length) return (
    <div className="flex flex-col items-center gap-3 py-16 text-center text-berry">
      <CatSticker name="blackSit" className="h-28 w-28 drop-shadow-sm" />
      <p className="font-semibold">Todavía no hay ventas en este turno 🌸</p>
    </div>
  );
  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {[...sales].reverse().map((s) => (
            <motion.li layout key={s.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 80 }} className="flex flex-col justify-between rounded-3xl bg-white/90 p-4 shadow-pink">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-bubble">{hm(s.ts)} hs</p>
                  <p className="mt-0.5 text-sm font-semibold">{s.items.map((i) => `${i.qty > 1 ? i.qty + '× ' : ''}${i.name}`).join(', ')}</p>
                  {s.items.some((i) => i.basePrice != null && i.basePrice !== i.price) && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {s.items.filter((i) => i.basePrice != null && i.basePrice !== i.price).map((i, idx) => (
                        <span key={idx} className="rounded-full bg-blush px-2.5 py-0.5 text-[11px] font-semibold text-berry">
                          {i.name}: {money(i.price)} ({signedMoney(i.price - i.basePrice!)} s/ base {money(i.basePrice!)})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <p className="shrink-0 text-lg font-extrabold text-berry">{money(s.total)}</p>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${BADGE[s.method][1]}`}>
                  {BADGE[s.method][0]}{s.method === 'mixed' && ` · ${money(s.cash)} + ${money(s.transfer)}`}
                </span>
                {conf === s.id ? (
                  <span className="flex items-center gap-2 text-sm">
                    <button type="button" onClick={() => { onDelete(s.id); setConf(null); }} className="rounded-full bg-hot px-3.5 py-1.5 font-bold text-white">Eliminar</button>
                    <button type="button" onClick={() => setConf(null)} className="rounded-full bg-blush px-3.5 py-1.5 font-semibold text-berry">No</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConf(s.id)} className="grid h-9 w-9 place-items-center rounded-full bg-blush text-berry" aria-label="Eliminar venta"><Trash2 size={16} /></button>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="flex justify-center pt-1">
        <CatSticker name="tabbySide" className="h-16 w-16 opacity-90 drop-shadow-sm" />
      </div>
    </div>
  );
}

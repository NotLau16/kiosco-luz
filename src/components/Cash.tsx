'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Copy, Check, Save, ChevronDown } from 'lucide-react';
import { Sale, Shift, money, totals, summaryText, copy, dmy, hm } from '@/lib/store';
import { Sheet, Btn } from './ui';
import { CatSticker } from './Cats';

async function boom() {
  const confetti = (await import('canvas-confetti')).default;
  const colors = ['#F472B6', '#EC4899', '#BE185D', '#FFE4EC', '#ffffff'];
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.7 }, colors });
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.8 }, colors }), 200);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.8 }, colors }), 350);
}

function CopyBtn({ text, soft }: { text: string; soft?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <Btn soft={soft} onClick={async () => { await copy(text); setOk(true); setTimeout(() => setOk(false), 2000); }}>
      {ok ? <><Check size={20} /> ¡Copiado!</> : <><Copy size={20} /> Copiar resumen para WhatsApp</>}
    </Btn>
  );
}

export default function Cash({ sales, start, shifts, onNewShift }: { sales: Sale[]; start: number; shifts: Shift[]; onNewShift: () => void }) {
  const t = totals(sales);
  const [open, setOpen] = useState(false); const [end, setEnd] = useState(0); const [exp, setExp] = useState<string | null>(null);
  const text = summaryText(sales, start, end || Date.now());
  const close = () => { setEnd(Date.now()); setOpen(true); boom(); };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <motion.div layout className="relative col-span-2 mt-6 rounded-3xl bg-gradient-to-br from-bubble via-hot to-berry p-5 text-white shadow-pink">
          <CatSticker name="blackLie" className="absolute -top-8 right-5 w-20 drop-shadow-sm" />
          <p className="text-sm font-semibold opacity-90">Total vendido 💰</p>
          <motion.p key={t.total} initial={{ scale: 1.1 }} animate={{ scale: 1 }} className="text-4xl font-extrabold">{money(t.total)}</motion.p>
        </motion.div>
        <div className="rounded-3xl bg-white p-4 shadow-pink"><p className="text-sm font-semibold text-berry">Efectivo 💵</p><p className="text-xl font-extrabold">{money(t.cash)}</p></div>
        <div className="rounded-3xl bg-white p-4 shadow-pink"><p className="text-sm font-semibold text-berry">Transfer / MP 📱</p><p className="text-xl font-extrabold">{money(t.transfer)}</p></div>
        <div className="col-span-2 rounded-3xl bg-white p-4 shadow-pink"><p className="text-sm font-semibold text-berry">Ventas realizadas 🧾</p><p className="text-xl font-extrabold">{t.count}</p></div>
      </div>

      <Btn onClick={close} disabled={!sales.length}><Lock size={20} /> Cerrar Caja del Turno</Btn>

      <div className="flex justify-center pt-1">
        <CatSticker name="tabbySit" className="h-20 w-20 opacity-90 drop-shadow-sm" />
      </div>

      {shifts.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-bold text-berry">Turnos anteriores 📚</h3>
          <div className="space-y-2">
            {shifts.map((s) => {
              const st = totals(s.sales);
              return (
                <div key={s.id} className="rounded-3xl bg-white/80 p-4 shadow-pink">
                  <button onClick={() => setExp(exp === s.id ? null : s.id)} className="flex w-full items-center justify-between text-left">
                    <span><span className="block text-sm font-semibold">{dmy(s.end)} · {hm(s.start)}–{hm(s.end)}</span><span className="text-xs text-berry">{st.count} ventas</span></span>
                    <span className="flex items-center gap-2 text-lg font-extrabold text-berry">{money(st.total)}<ChevronDown size={18} className={exp === s.id ? 'rotate-180' : ''} /></span>
                  </button>
                  {exp === s.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 space-y-3 overflow-hidden">
                      <pre className="whitespace-pre-wrap rounded-2xl bg-cream p-3 text-sm">{summaryText(s.sales, s.start, s.end)}</pre>
                      <CopyBtn soft text={summaryText(s.sales, s.start, s.end)} />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="¡Caja cerrada! 🎉">
        <pre className="mb-4 whitespace-pre-wrap rounded-3xl bg-white p-4 text-sm leading-relaxed shadow-pink">{text}</pre>
        <div className="space-y-3">
          <CopyBtn text={text} soft />
          <Btn onClick={() => { onNewShift(); setOpen(false); }}><Save size={20} /> Guardar y empezar nuevo turno</Btn>
        </div>
      </Sheet>
    </div>
  );
}

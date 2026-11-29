'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Copy, Check, Save, ChevronDown, Pencil } from 'lucide-react';
import { Sale, Shift, money, totals, summaryText, copy, dmy, hm } from '@/lib/store';
import { Sheet, MoneyInput, Btn } from './ui';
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

export default function Cash({
  sales, start, openingCash, shifts, onSetOpeningCash, onNewShift,
}: {
  sales: Sale[]; start: number; openingCash: number; shifts: Shift[];
  onSetOpeningCash: (n: number) => void; onNewShift: () => void;
}) {
  const t = totals(sales);
  const drawerCash = openingCash + t.cash;
  const [open, setOpen] = useState(false); const [end, setEnd] = useState(0); const [exp, setExp] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false); const [draftOpening, setDraftOpening] = useState(0);
  const text = summaryText(sales, start, end || Date.now(), openingCash);
  const close = () => { setEnd(Date.now()); setOpen(true); boom(); };
  const openEditor = () => { setDraftOpening(openingCash); setAskOpen(true); };
  const saveOpening = () => { onSetOpeningCash(draftOpening); setAskOpen(false); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/90 p-4 shadow-pink">
        <div className="min-w-0">
          <p className="text-sm font-bold text-berry">Caja inicial (turno anterior) 🏦</p>
          <p className="text-xs text-wine/70">
            {openingCash > 0 ? 'Plata con la que arrancó este turno' : 'Anotá cuánta plata quedó al empezar'}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-wine">{money(openingCash)}</p>
        </div>
        <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={openEditor}
          className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-blush px-4 py-2.5 text-sm font-bold text-berry">
          <Pencil size={15} /> {openingCash > 0 ? 'Editar' : 'Anotar'}
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <motion.div layout className="relative col-span-2 mt-5 rounded-3xl bg-gradient-to-br from-bubble via-hot to-berry p-5 text-white shadow-pink">
          <CatSticker name="blackLie" className="absolute -top-8 right-5 w-20 drop-shadow-sm" />
          <p className="text-sm font-semibold opacity-90">Total vendido 💰</p>
          <motion.p key={t.total} initial={{ scale: 1.1 }} animate={{ scale: 1 }} className="text-4xl font-extrabold">{money(t.total)}</motion.p>
          {openingCash > 0 && (
            <p className="mt-1.5 text-xs font-semibold text-white/90">
              Efectivo total en caja: {money(drawerCash)} (inicial + ventas)
            </p>
          )}
        </motion.div>
        <div className="rounded-3xl bg-white p-4 shadow-pink"><p className="text-sm font-semibold text-berry">Efectivo ventas 💵</p><p className="text-xl font-extrabold">{money(t.cash)}</p></div>
        <div className="rounded-3xl bg-white p-4 shadow-pink"><p className="text-sm font-semibold text-berry">Transfer / MP 📱</p><p className="text-xl font-extrabold">{money(t.transfer)}</p></div>
        <div className="rounded-3xl bg-white p-4 shadow-pink">
          <p className="text-sm font-semibold text-berry">Efectivo en caja 🧮</p>
          <p className="text-xl font-extrabold">{money(drawerCash)}</p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-pink"><p className="text-sm font-semibold text-berry">Ventas realizadas 🧾</p><p className="text-xl font-extrabold">{t.count}</p></div>
      </div>

      <Btn onClick={close} disabled={!sales.length && !openingCash}><Lock size={20} /> Cerrar Caja del Turno</Btn>

      <div className="flex justify-center pt-1">
        <CatSticker name="tabbySit" className="h-20 w-20 opacity-90 drop-shadow-sm" />
      </div>

      {shifts.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-bold text-berry">Turnos anteriores 📚</h3>
          <div className="space-y-2">
            {shifts.map((s) => {
              const st = totals(s.sales);
              const shiftOpening = s.openingCash ?? 0;
              return (
                <div key={s.id} className="rounded-3xl bg-white/80 p-4 shadow-pink">
                  <button onClick={() => setExp(exp === s.id ? null : s.id)} className="flex w-full items-center justify-between text-left">
                    <span>
                      <span className="block text-sm font-semibold">{dmy(s.end)} · {hm(s.start)}–{hm(s.end)}</span>
                      <span className="text-xs text-berry">{st.count} ventas{shiftOpening > 0 ? ` · Inicio ${money(shiftOpening)}` : ''}</span>
                    </span>
                    <span className="flex items-center gap-2 text-lg font-extrabold text-berry">{money(st.total)}<ChevronDown size={18} className={exp === s.id ? 'rotate-180' : ''} /></span>
                  </button>
                  {exp === s.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 space-y-3 overflow-hidden">
                      <pre className="whitespace-pre-wrap rounded-2xl bg-cream p-3 text-sm">{summaryText(s.sales, s.start, s.end, shiftOpening)}</pre>
                      <CopyBtn soft text={summaryText(s.sales, s.start, s.end, shiftOpening)} />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Sheet open={askOpen} onClose={() => setAskOpen(false)} title="Caja al iniciar turno 🏦">
        <div className="space-y-3">
          <p className="text-sm text-berry">
            Anotá cuánta plata quedó de la caja anterior cuando arrancás. Al cerrar tu turno vuelve a <strong>$0</strong> para el día siguiente.
          </p>
          <MoneyInput autoFocus value={draftOpening} onChange={setDraftOpening} placeholder="$ 0" />
          <Btn onClick={saveOpening}>Guardar monto inicial ✨</Btn>
          {(openingCash > 0 || draftOpening > 0) && (
            <Btn soft onClick={() => { onSetOpeningCash(0); setDraftOpening(0); setAskOpen(false); }}>Dejar en $0</Btn>
          )}
        </div>
      </Sheet>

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

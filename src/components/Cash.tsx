'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Copy, Check, Save, ChevronDown, Pencil, Trash2, MapPin, Unlock } from 'lucide-react';
import { LOCALES, Sale, Shift, money, totals, summaryText, copy, dmy, hm } from '@/lib/store';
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
  sales, start, shiftOpen, local, openingCash, shifts, onOpenShift, onNewShift, onDeleteShift,
}: {
  sales: Sale[]; start: number; shiftOpen: boolean; local: string; openingCash: number; shifts: Shift[];
  onOpenShift: (local: string, openingCash: number) => void; onNewShift: (endTs?: number, savedCash?: number) => void; onDeleteShift: (id: string) => void;
}) {
  const t = totals(sales);
  const drawerCash = openingCash + t.cash;
  const [open, setOpen] = useState(false); const [end, setEnd] = useState(0); const [savedCash, setSavedCash] = useState(0);
  const [exp, setExp] = useState<string | null>(null); const [confDel, setConfDel] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false); const [draftOpening, setDraftOpening] = useState(0); const [draftLocal, setDraftLocal] = useState('');
  const clampedSaved = Math.min(Math.max(0, savedCash), t.cash);
  const regFromSales = t.cash - clampedSaved;
  const text = summaryText(sales, start, end || Date.now(), openingCash, local, clampedSaved);
  const close = () => { setEnd(Date.now()); setSavedCash(0); setOpen(true); boom(); };
  const openEditor = () => { setDraftOpening(openingCash); setDraftLocal(local); setAskOpen(true); };
  const saveOpening = () => { if (!draftLocal) return; onOpenShift(draftLocal, draftOpening); setAskOpen(false); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/90 p-4 shadow-pink">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-bold text-berry">
              {shiftOpen ? 'Caja abierta 🏦' : 'Turno sin abrir 🔓'}
            </p>
            {shiftOpen && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Desde {hm(start)} hs
              </span>
            )}
          </div>
          {shiftOpen ? (
            <>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-wine/80">
                <MapPin size={12} className="shrink-0 text-hot" /> {local || 'Sin local elegido'}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-wine">
                {money(openingCash)} <span className="text-xs font-semibold text-wine/60">inicial</span>
              </p>
            </>
          ) : (
            <p className="mt-0.5 text-xs text-wine/70">Elegí en qué local estás y anotá cuánta plata quedó en caja para empezar el horario.</p>
          )}
        </div>
        <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={openEditor}
          className={`flex shrink-0 items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold ${shiftOpen ? 'bg-blush text-berry' : 'bg-gradient-to-r from-bubble to-hot text-white shadow-pink'}`}>
          {shiftOpen ? <><Pencil size={15} /> Editar</> : <><Unlock size={15} /> Abrir caja</>}
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2 md:grid-cols-4">
        <motion.div layout className="relative col-span-full mt-5 rounded-3xl bg-gradient-to-br from-bubble via-hot to-berry p-5 text-white shadow-pink">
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

      <Btn onClick={close} disabled={!shiftOpen && !sales.length}><Lock size={20} /> Cerrar Caja del Turno</Btn>

      <div className="flex justify-center pt-1">
        <CatSticker name="tabbySit" className="h-20 w-20 opacity-90 drop-shadow-sm" />
      </div>

      {shifts.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-bold text-berry">Turnos anteriores 📚</h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {shifts.map((s) => {
              const st = totals(s.sales);
              const shiftOpening = s.openingCash ?? 0;
              const shiftSaved = s.savedCash ?? 0;
              const shiftSummary = summaryText(s.sales, s.start, s.end, shiftOpening, s.local ?? '', shiftSaved);
              return (
                <div key={s.id} className="rounded-3xl bg-white/90 p-4 shadow-pink">
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={() => setExp(exp === s.id ? null : s.id)} className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left">
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{dmy(s.end)} · {hm(s.start)}–{hm(s.end)} hs</span>
                        {s.local && <span className="block truncate text-xs font-bold text-hot">📍 {s.local}</span>}
                        <span className="block text-xs text-berry">
                          {st.count} {st.count === 1 ? 'venta' : 'ventas'}
                          {shiftOpening > 0 ? ` · Inicio ${money(shiftOpening)}` : ''}
                          {shiftSaved > 0 ? ` · Guardada ${money(shiftSaved)}` : ''}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-lg font-extrabold text-berry">
                        {money(st.total)}<ChevronDown size={18} className={`transition ${exp === s.id ? 'rotate-180' : ''}`} />
                      </span>
                    </button>
                    {confDel === s.id ? (
                      <span className="flex shrink-0 items-center gap-1.5 text-xs">
                        <button type="button" onClick={() => { onDeleteShift(s.id); setConfDel(null); if (exp === s.id) setExp(null); }}
                          className="rounded-full bg-hot px-3 py-1.5 font-bold text-white">Eliminar</button>
                        <button type="button" onClick={() => setConfDel(null)}
                          className="rounded-full bg-blush px-3 py-1.5 font-semibold text-berry">No</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfDel(s.id)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush text-berry" aria-label="Eliminar caja del historial">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  {exp === s.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 space-y-3 overflow-hidden">
                      <pre className="whitespace-pre-wrap rounded-2xl bg-cream p-3 text-sm">{shiftSummary}</pre>
                      <CopyBtn soft text={shiftSummary} />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Sheet open={askOpen} onClose={() => setAskOpen(false)} title={shiftOpen ? 'Editar caja del turno 🏦' : 'Abrir caja del turno 🔓'}>
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-bold text-berry">1. ¿En qué local estás?</p>
            <div className="grid grid-cols-3 gap-2">
              {LOCALES.map((loc) => {
                const active = draftLocal === loc.id;
                return (
                  <motion.button key={loc.id} type="button" whileTap={{ scale: 0.94 }} onClick={() => setDraftLocal(loc.id)}
                    className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center transition ${active ? 'bg-gradient-to-br from-bubble to-hot text-white shadow-pink' : 'border-2 border-blush bg-white text-berry'}`}>
                    <span className="text-[11px] font-semibold opacity-85">{loc.label}</span>
                    <span className="text-sm font-extrabold leading-tight">{loc.name}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-bold text-berry">2. ¿Con cuánta plata quedó la caja anterior?</p>
            <MoneyInput value={draftOpening} onChange={setDraftOpening} placeholder="$ 0" />
            <p className="mt-1.5 text-xs text-wine/70">
              {shiftOpen
                ? 'Podés corregir el local o el monto inicial sin cambiar la hora de apertura.'
                : 'El horario del turno arranca ahora. Al cerrar la caja vuelve todo a $0 para mañana.'}
            </p>
          </div>

          <Btn onClick={saveOpening} disabled={!draftLocal}>
            {shiftOpen ? 'Guardar cambios ✨' : 'Abrir caja y empezar horario ✨'}
          </Btn>
        </div>
      </Sheet>

      <Sheet open={open} onClose={() => setOpen(false)} title="¡Caja cerrada! 🎉">
        {t.cash > 0 && (
          <div className="mb-4 space-y-3 rounded-3xl bg-white p-4 shadow-pink">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-berry">Reparto del efectivo ganado</p>
              <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-extrabold text-berry">{money(t.cash)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-wine/80">🏪 Caja registradora</label>
                <MoneyInput value={regFromSales} onChange={(v) => setSavedCash(Math.max(0, t.cash - Math.min(v, t.cash)))}
                  className="!rounded-2xl !px-3 !py-2 !text-base" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-wine/80">🔐 Caja guardada</label>
                <MoneyInput value={clampedSaved} onChange={(v) => setSavedCash(Math.min(Math.max(0, v), t.cash))}
                  className="!rounded-2xl !px-3 !py-2 !text-base" />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setSavedCash(0)} className="rounded-full bg-blush px-3 py-1 text-xs font-bold text-berry">Todo a registradora</button>
              <button type="button" onClick={() => setSavedCash(Math.round(t.cash / 2))} className="rounded-full bg-blush px-3 py-1 text-xs font-bold text-berry">Mitad</button>
              <button type="button" onClick={() => setSavedCash(t.cash)} className="rounded-full bg-blush px-3 py-1 text-xs font-bold text-berry">Todo a guardada</button>
            </div>
            {openingCash > 0 && (
              <p className="text-xs font-semibold text-berry">
                Total que queda en Caja registradora: {money(openingCash + regFromSales)} ({money(openingCash)} inicial + {money(regFromSales)} ventas)
              </p>
            )}
          </div>
        )}
        <pre className="mb-4 whitespace-pre-wrap rounded-3xl bg-white p-4 text-sm leading-relaxed shadow-pink">{text}</pre>
        <div className="space-y-3">
          <CopyBtn text={text} soft />
          <Btn onClick={() => { onNewShift(end || Date.now(), clampedSaved); setOpen(false); }}><Save size={20} /> Guardar y volver caja a $0</Btn>
        </div>
      </Sheet>
    </div>
  );
}

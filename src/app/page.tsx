'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Receipt, Wallet, Tag } from 'lucide-react';
import { useStore, totals, money } from '@/lib/store';
import Sell, { CartItem } from '@/components/Sell';
import History from '@/components/History';
import Cash from '@/components/Cash';
import Products from '@/components/Products';
import { CatSticker, PageCatsBackdrop } from '@/components/Cats';

const TABS = [
  { id: 'sell', label: 'Vender', Icon: ShoppingBag },
  { id: 'history', label: 'Historial', Icon: Receipt },
  { id: 'cash', label: 'Caja', Icon: Wallet },
  { id: 'products', label: 'Productos', Icon: Tag },
] as const;
type TabId = (typeof TABS)[number]['id'];

export default function Page() {
  const s = useStore();
  const [tab, setTab] = useState<TabId>('sell');
  const [cart, setCart] = useState<CartItem[]>([]);
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  if (!s.ready) return <div className="grid min-h-dvh place-items-center text-5xl">🌸</div>;

  const t = totals(s.st.sales);
  const today = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageCatsBackdrop />
      <div className="relative z-10 mx-auto min-h-dvh max-w-lg px-4 pb-[calc(11rem+env(safe-area-inset-bottom))] md:max-w-2xl md:px-6">
        <header className="sticky top-0 z-30 -mx-4 flex h-[calc(68px+env(safe-area-inset-top))] items-center justify-between gap-2 bg-cream/85 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl md:-mx-6 md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <CatSticker name="tabbyHead" className="h-10 w-10 shrink-0 drop-shadow-sm" />
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold text-berry sm:text-xl">Hola, Luz ✨</h1>
              <p className="truncate text-xs font-medium capitalize text-wine/70">
                {today}{s.st.local ? ` · ${s.st.local}` : ''}
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-3xl bg-white px-3.5 py-2 text-right shadow-pink sm:px-4">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-bubble">Vendido en el turno</p>
            <motion.p key={t.total} initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} className="text-base font-extrabold leading-tight text-berry sm:text-lg">
              {money(t.total)}
            </motion.p>
          </div>
        </header>

      <main className="pt-2">
        {!s.st.shiftOpen && tab === 'sell' && (
          <button type="button" onClick={() => setTab('cash')}
            className="mb-2 flex w-full items-center justify-between gap-2 rounded-2xl border border-bubble/30 bg-white/90 px-4 py-2.5 text-left text-xs font-bold text-berry shadow-pink">
            <span>🔓 Turno sin abrir · Elegí tu local y plata inicial</span>
            <span className="shrink-0 rounded-full bg-blush px-2.5 py-1">Abrir caja</span>
          </button>
        )}
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            {tab === 'sell' && <Sell products={s.st.products} cart={cart} setCart={setCart} setBasePrice={s.setPrice} onRegister={s.addSale} />}
            {tab === 'history' && <History sales={s.st.sales} onDelete={s.delSale} />}
            {tab === 'cash' && <Cash sales={s.st.sales} start={s.st.start} shiftOpen={s.st.shiftOpen} local={s.st.local} openingCash={s.st.openingCash} shifts={s.st.shifts} onOpenShift={s.openShift} onNewShift={s.newShift} onDeleteShift={s.delShift} />}
            {tab === 'products' && <Products products={s.st.products} onPrice={s.setPrice} onAdd={s.addProduct} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-2 md:max-w-2xl">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} className="relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 py-1.5">
              {tab === id && <motion.span layoutId="pill" className="absolute inset-x-2 inset-y-0 rounded-2xl bg-blush" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
              <motion.span className="relative" animate={{ scale: tab === id ? 1.15 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
                <Icon size={22} className={tab === id ? 'text-hot' : 'text-wine/50'} />
              </motion.span>
              <span className={`relative text-xs font-semibold ${tab === id ? 'text-berry' : 'text-wine/50'}`}>{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
    </>
  );
}

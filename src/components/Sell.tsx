'use client';
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Zap, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import { CATEGORIES, Product } from '@/data/products';
import { money, uid, Sale, Method } from '@/lib/store';
import { Sheet, MoneyInput, Btn, norm } from './ui';

export type CartItem = { key: string; pid?: string; name: string; price: number; qty: number };
type Props = {
  products: Product[]; cart: CartItem[]; setCart: Dispatch<SetStateAction<CartItem[]>>;
  setBasePrice: (id: string, price: number) => void; onRegister: (s: Sale) => void;
};

export default function Sell({ products, cart, setCart, setBasePrice, onRegister }: Props) {
  const [q, setQ] = useState(''); const [cat, setCat] = useState('all');
  const [ask, setAsk] = useState<Product | null>(null); const [askPrice, setAskPrice] = useState(0); const [save, setSave] = useState(true);
  const [quick, setQuick] = useState(false); const [qAmt, setQAmt] = useState(0); const [qDesc, setQDesc] = useState('');
  const [open, setOpen] = useState(false); const [toast, setToast] = useState(false);

  const list = useMemo(() => {
    const n = norm(q);
    return products.filter((p) => (cat === 'all' || p.category === cat) && norm(p.name).includes(n));
  }, [products, q, cat]);
  const qtyOf = (id: string) => cart.filter((c) => c.pid === id).reduce((a, c) => a + c.qty, 0);
  const items = cart.reduce((a, c) => a + c.qty, 0);
  const total = cart.reduce((a, c) => a + c.qty * c.price, 0);

  const add = (name: string, price: number, pid?: string) =>
    setCart((c) => {
      const i = c.findIndex((x) => pid && x.pid === pid && x.price === price);
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { key: uid(), pid, name, price, qty: 1 }];
    });
  const tap = (p: Product) => {
    if (p.price == null) { setAsk(p); setAskPrice(0); setSave(true); } else add(p.name, p.price, p.id);
  };
  const confirmAsk = () => {
    if (!ask || !askPrice) return;
    if (save) setBasePrice(ask.id, askPrice);
    add(ask.name, askPrice, ask.id); setAsk(null);
  };
  const confirmQuick = () => {
    if (!qAmt) return;
    add(qDesc.trim() || 'Venta rápida', qAmt); setQuick(false); setQAmt(0); setQDesc('');
  };
  const done = (method: Method, cash: number) => {
    onRegister({ id: uid(), ts: Date.now(), items: cart.map(({ name, price, qty }) => ({ name, price, qty })), total, method, cash, transfer: total - cash });
    setCart([]); setOpen(false); setToast(true); setTimeout(() => setToast(false), 1800);
  };
  useEffect(() => { if (open && !cart.length) setOpen(false); }, [open, cart.length]);

  return (
    <div>
      <div className="sticky top-[68px] z-20 -mx-4 bg-cream/80 px-4 pb-2 pt-1 backdrop-blur-xl">
        <div className="flex items-center gap-2 rounded-3xl bg-white px-4 py-3 shadow-pink">
          <Search size={18} className="text-bubble" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto…" className="w-full bg-transparent outline-none" />
        </div>
        <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
          {[{ id: 'all', label: 'Todo', emoji: '✨' }, ...CATEGORIES].map((c) => (
            <motion.button key={c.id} whileTap={{ scale: 0.9 }} onClick={() => setCat(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${cat === c.id ? 'bg-gradient-to-r from-bubble to-hot text-white shadow-pink' : 'bg-white text-berry'}`}>
              {c.emoji} {c.label}
            </motion.button>
          ))}
        </div>
      </div>

      <Btn onClick={() => setQuick(true)} className="my-3 py-3"><Zap size={20} /> Venta Rápida / Monto Manual</Btn>

      <div className="grid grid-cols-2 gap-3">
        {list.map((p) => {
          const n = qtyOf(p.id);
          return (
            <motion.button key={p.id} whileTap={{ scale: 0.9 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }} onClick={() => tap(p)}
              className="relative flex min-h-[96px] flex-col justify-between rounded-3xl border border-white bg-white/70 p-3 text-left shadow-pink backdrop-blur">
              <span className="line-clamp-3 text-sm font-semibold leading-tight">{p.name}</span>
              <span className={`mt-2 w-fit rounded-full px-3 py-1 text-sm font-bold ${p.price == null ? 'bg-amber-100 text-amber-700' : 'bg-blush text-berry'}`}>
                {p.price == null ? 'Poner precio' : money(p.price)}
              </span>
              {n > 0 && (
                <motion.span key={n} initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 10 }}
                  className="absolute -right-1 -top-2 grid h-7 min-w-7 place-items-center rounded-full bg-hot px-1.5 text-sm font-bold text-white shadow-pink">{n}</motion.span>
              )}
            </motion.button>
          );
        })}
      </div>
      {!list.length && <p className="py-10 text-center text-berry">Nada por acá 🌸 Probá con Venta Rápida</p>}

      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 mx-auto max-w-md px-4">
        <AnimatePresence>
          {items > 0 && (
            <motion.button initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }} onClick={() => setOpen(true)}
              className="pointer-events-auto flex w-full items-center justify-between rounded-3xl bg-gradient-to-r from-berry to-hot px-5 py-4 text-white shadow-pink">
              <span className="flex items-center gap-2 font-semibold"><ShoppingBag size={20} /> {items} {items === 1 ? 'ítem' : 'ítems'}</span>
              <motion.span key={total} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="text-xl font-extrabold">{money(total)}</motion.span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
            className="fixed left-1/2 top-4 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-berry shadow-pink">
            <Check size={18} /> ¡Venta registrada! ✨
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={!!ask} onClose={() => setAsk(null)} title={ask?.name ?? ''}>
        <p className="mb-2 text-sm text-berry">Este producto no tiene precio. ¿A cuánto lo vendés?</p>
        <MoneyInput autoFocus value={askPrice} onChange={setAskPrice} />
        <label className="my-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-5 w-5 accent-pink-500" /> Guardar como precio base</label>
        <Btn onClick={confirmAsk} disabled={!askPrice}><Plus size={20} /> Agregar</Btn>
      </Sheet>

      <Sheet open={quick} onClose={() => setQuick(false)} title="Venta rápida ⚡">
        <MoneyInput autoFocus value={qAmt} onChange={setQAmt} placeholder="Monto $" />
        <input value={qDesc} onChange={(e) => setQDesc(e.target.value)} placeholder="Descripción (opcional)" className="my-3 w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 outline-none focus:border-hot" />
        <Btn onClick={confirmQuick} disabled={!qAmt}><Plus size={20} /> Agregar al carrito</Btn>
      </Sheet>

      <CartSheet open={open} onClose={() => setOpen(false)} cart={cart} setCart={setCart} total={total} onDone={done} />
    </div>
  );
}

function CartSheet({ open, onClose, cart, setCart, total, onDone }: {
  open: boolean; onClose: () => void; cart: CartItem[]; setCart: Dispatch<SetStateAction<CartItem[]>>; total: number; onDone: (m: Method, cash: number) => void;
}) {
  const [method, setMethod] = useState<Method>('cash'); const [paid, setPaid] = useState(0); const [mix, setMix] = useState(0);
  const mixCash = Math.min(mix, total);
  const qty = (key: string, d: number) => setCart((c) => c.map((i) => (i.key === key ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0));
  const price = (key: string, p: number) => setCart((c) => c.map((i) => (i.key === key ? { ...i, price: p } : i)));
  const go = () => { onDone(method, method === 'cash' ? total : method === 'transfer' ? 0 : mixCash); setPaid(0); setMix(0); };
  const METHODS: [Method, string, string][] = [['cash', '💵', 'Efectivo'], ['transfer', '📱', 'Transfer / MP'], ['mixed', '💵+📱', 'Mixto']];

  return (
    <Sheet open={open} onClose={onClose} title="Tu carrito 🛍️">
      <div className="space-y-2">
        {cart.map((i) => (
          <motion.div layout key={i.key} className="flex items-center gap-2 rounded-3xl bg-white p-3 shadow-pink">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{i.name}</p>
              <MoneyInput value={i.price} onChange={(p) => price(i.key, p)} className="mt-1 !w-28 !rounded-xl !px-3 !py-1 !text-base" />
            </div>
            <div className="flex items-center gap-2">
              <motion.button whileTap={{ scale: 0.8 }} onClick={() => qty(i.key, -1)} className="rounded-full bg-blush p-2"><Minus size={16} /></motion.button>
              <span className="w-5 text-center font-bold">{i.qty}</span>
              <motion.button whileTap={{ scale: 0.8 }} onClick={() => qty(i.key, 1)} className="rounded-full bg-hot p-2 text-white"><Plus size={16} /></motion.button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="my-4 flex items-center justify-between text-lg">
        <span className="font-semibold">Total</span><span className="text-2xl font-extrabold text-berry">{money(total)}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {METHODS.map(([m, e, l]) => (
          <motion.button key={m} whileTap={{ scale: 0.92 }} onClick={() => setMethod(m)}
            className={`rounded-3xl p-3 text-center text-sm font-semibold ${method === m ? 'bg-gradient-to-br from-bubble to-hot text-white shadow-pink' : 'bg-white text-berry'}`}>
            <div className="text-xl">{e}</div>{l}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={method} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
          {method === 'cash' && (
            <div>
              <p className="mb-1 text-sm text-berry">¿Con cuánto paga? (opcional)</p>
              <MoneyInput value={paid} onChange={setPaid} />
              <div className="mt-2 flex flex-wrap gap-2">
                {[total, 5000, 10000, 20000].filter((v, i, a) => v >= total && a.indexOf(v) === i).map((v) => (
                  <button key={v} onClick={() => setPaid(v)} className="rounded-full bg-blush px-3 py-1 text-sm font-semibold text-berry">{v === total ? 'Justo' : money(v)}</button>
                ))}
              </div>
              {paid > 0 && (
                <motion.p key={paid - total} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className={`mt-3 rounded-2xl p-3 text-center text-lg font-bold ${paid >= total ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {paid >= total ? `Vuelto: ${money(paid - total)}` : `Faltan ${money(total - paid)}`}
                </motion.p>
              )}
            </div>
          )}
          {method === 'mixed' && (
            <div>
              <p className="mb-1 text-sm text-berry">¿Cuánto pagó en efectivo? 💵</p>
              <MoneyInput value={mix} onChange={setMix} />
              <p className="mt-3 rounded-2xl bg-sky-100 p-3 text-center font-bold text-sky-700">📱 Transferencia: {money(total - mixCash)}</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <motion.div className="mt-5" animate={{ scale: [1, 1.02, 1] }} transition={{ repeat: Infinity, duration: 2.4 }}>
        <Btn onClick={go} disabled={total <= 0}>Registrar Venta ✨</Btn>
      </motion.div>
    </Sheet>
  );
}

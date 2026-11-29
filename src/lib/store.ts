'use client';
import { useEffect, useState } from 'react';
import { PRODUCTS, Product } from '@/data/products';

export type Method = 'cash' | 'transfer' | 'mixed';
export type SaleItem = { name: string; price: number; qty: number; basePrice?: number };
export type Sale = { id: string; ts: number; items: SaleItem[]; total: number; method: Method; cash: number; transfer: number };
export type Shift = { id: string; start: number; end: number; sales: Sale[]; openingCash?: number };
type State = { products: Product[]; sales: Sale[]; start: number; shifts: Shift[]; openingCash: number };

const KEY = 'kiosco-luz-v1';
export const money = (n: number) => '$' + Math.round(n).toLocaleString('es-AR');
export const signedMoney = (n: number) => `${n >= 0 ? '+' : '-'}${money(Math.abs(n))}`;
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export const totals = (sales: Sale[]) =>
  sales.reduce((a, s) => ({ cash: a.cash + s.cash, transfer: a.transfer + s.transfer, total: a.total + s.total, count: a.count + 1 }), { cash: 0, transfer: 0, total: 0, count: 0 });

export const hm = (n: number) => new Date(n).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
export const dmy = (n: number) => new Date(n).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export function summaryText(sales: Sale[], start: number, end: number, openingCash = 0) {
  const t = totals(sales);
  return [
    '🌸 *Cierre de caja – Kiosco*', `📅 ${dmy(end)}`, `🕐 Turno: ${hm(start)} a ${hm(end)} hs`, '',
    ...(openingCash > 0 ? [`🏦 Caja inicial (turno anterior): ${money(openingCash)}`] : []),
    `💵 Efectivo ventas: ${money(t.cash)}`, `📱 Transferencia/MP: ${money(t.transfer)}`, `💰 *Total vendido: ${money(t.total)}*`,
    ...(openingCash > 0 ? [`🧮 *Efectivo total en caja: ${money(openingCash + t.cash)}*`] : []),
    `🧾 Ventas: ${t.count}`,
  ].join('\n');
}

export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); } catch {
    const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove();
  }
}

export function useStore() {
  const [st, setSt] = useState<State>({ products: PRODUCTS, sales: [], start: Date.now(), shifts: [], openingCash: 0 });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const r = localStorage.getItem(KEY);
      if (r) {
        const parsed = JSON.parse(r);
        setSt((prev) => ({ ...prev, ...parsed, openingCash: parsed.openingCash ?? 0 }));
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }, [st, ready]);
  const up = (f: (s: State) => Partial<State>) => setSt((s) => ({ ...s, ...f(s) }));
  return {
    st, ready,
    addSale: (sale: Sale) => up((s) => ({ sales: [...s.sales, sale] })),
    delSale: (id: string) => up((s) => ({ sales: s.sales.filter((x) => x.id !== id) })),
    setPrice: (id: string, price: number | null) => up((s) => ({ products: s.products.map((p) => (p.id === id ? { ...p, price } : p)) })),
    addProduct: (p: Product) => up((s) => ({ products: [p, ...s.products] })),
    setOpeningCash: (openingCash: number) => up(() => ({ openingCash: Math.max(0, Math.round(openingCash)) })),
    newShift: () => up((s) => ({
      shifts: [{ id: uid(), start: s.start, end: Date.now(), sales: s.sales, ...(s.openingCash > 0 ? { openingCash: s.openingCash } : {}) }, ...s.shifts],
      sales: [],
      start: Date.now(),
      openingCash: 0,
    })),
  };
}

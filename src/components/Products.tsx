'use client';
import { useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { CATEGORIES, CatId, Product } from '@/data/products';
import { uid } from '@/lib/store';
import { Sheet, MoneyInput, Btn, norm, num } from './ui';
import { CatSticker } from './Cats';

function Row({ p, onPrice }: { p: Product; onPrice: (id: string, price: number | null) => void }) {
  const [v, setV] = useState(p.price == null ? '' : String(p.price));
  const commit = () => { const n = v === '' ? null : num(v); if (n !== p.price) onPrice(p.id, n); };
  return (
    <li className="flex items-center gap-3 rounded-3xl bg-white/80 p-3 shadow-pink">
      <span className="min-w-0 flex-1 text-sm font-semibold leading-tight">{p.name}</span>
      <input inputMode="numeric" placeholder="Sin precio" value={v ? '$ ' + Number(v).toLocaleString('es-AR') : ''}
        onChange={(e) => setV(String(num(e.target.value) || ''))} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className={`w-28 rounded-xl border-2 px-3 py-2 text-right font-bold outline-none focus:border-hot ${p.price == null ? 'border-amber-200 bg-amber-50' : 'border-blush bg-cream'}`} />
    </li>
  );
}

export default function Products({ products, onPrice, onAdd }: { products: Product[]; onPrice: (id: string, price: number | null) => void; onAdd: (p: Product) => void }) {
  const [q, setQ] = useState(''); const [cat, setCat] = useState<string>('all');
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [price, setPrice] = useState(0); const [nc, setNc] = useState<CatId>('alm');
  const list = useMemo(() => { const n = norm(q); return products.filter((p) => (cat === 'all' || p.category === cat) && norm(p.name).includes(n)); }, [products, q, cat]);
  const save = () => {
    if (!name.trim()) return;
    onAdd({ id: uid(), name: name.trim(), price: price || null, category: nc });
    setOpen(false); setName(''); setPrice(0); setCat(nc);
  };
  return (
    <div className="space-y-3">
      <div className="relative pt-11">
        <CatSticker name="tabbySide" className="absolute right-5 top-0.5 z-10 h-12 w-12 drop-shadow-sm" />
        <Btn onClick={() => setOpen(true)} className="py-3"><Plus size={20} /> Agregar producto</Btn>
      </div>
      <div className="flex items-center gap-2 rounded-3xl bg-white px-4 py-3 shadow-pink">
        <Search size={18} className="text-bubble" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar para editar precio…" className="w-full bg-transparent outline-none" />
      </div>
      <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 font-semibold text-berry outline-none">
        <option value="all">✨ Todas las categorías</option>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
      </select>
      <p className="px-1 text-xs text-berry">Tocá un precio para editarlo; se guarda solo al salir del campo.</p>
      <ul className="space-y-2">{list.map((p) => <Row key={p.id + ':' + p.price} p={p} onPrice={onPrice} />)}</ul>

      <Sheet open={open} onClose={() => setOpen(false)} title="Nuevo producto 🌸">
        <div className="space-y-3">
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className="w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 outline-none focus:border-hot" />
          <select value={nc} onChange={(e) => setNc(e.target.value as CatId)} className="w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 outline-none">
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </select>
          <MoneyInput value={price} onChange={setPrice} placeholder="Precio (opcional)" />
          <Btn onClick={save} disabled={!name.trim()}>Guardar ✨</Btn>
        </div>
      </Sheet>
    </div>
  );
}

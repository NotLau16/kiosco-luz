'use client';
import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { CATEGORIES, CatId, Product } from '@/data/products';
import { uid } from '@/lib/store';
import { Sheet, MoneyInput, SearchBox, Btn, norm, num } from './ui';
import { CatSticker } from './Cats';

function Row({ p, onPrice }: { p: Product; onPrice: (id: string, price: number | null) => void }) {
  const [v, setV] = useState(p.price == null ? '' : String(p.price));
  const commit = () => { const n = v === '' ? null : num(v); if (n !== p.price) onPrice(p.id, n); };
  return (
    <li className="flex items-center gap-3 rounded-3xl bg-white/90 p-3 shadow-pink">
      <span className="min-w-0 flex-1 text-sm font-semibold leading-tight">{p.name}</span>
      <input type="text" inputMode="numeric" enterKeyHint="done" placeholder="Sin precio" value={v ? '$ ' + Number(v).toLocaleString('es-AR') : ''}
        onChange={(e) => setV(String(num(e.target.value) || ''))} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className={`w-28 rounded-xl border-2 px-3 py-2 text-right text-base font-bold outline-none focus:border-hot ${p.price == null ? 'border-amber-200 bg-amber-50' : 'border-blush bg-cream'}`} />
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
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <SearchBox value={q} onChange={setQ} placeholder="Buscar para editar precio…" className="flex-1" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-[48px] w-full rounded-3xl border-2 border-blush bg-white px-4 py-2.5 text-base font-semibold text-berry outline-none sm:w-56">
          <option value="all">✨ Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
        </select>
      </div>
      <p className="px-1 text-xs text-berry">Tocá un precio para editarlo; se guarda solo al salir del campo.</p>
      <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">{list.map((p) => <Row key={p.id + ':' + p.price} p={p} onPrice={onPrice} />)}</ul>

      <Sheet open={open} onClose={() => setOpen(false)} title="Nuevo producto 🌸">
        <div className="space-y-3">
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className="w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 text-base outline-none focus:border-hot" />
          <select value={nc} onChange={(e) => setNc(e.target.value as CatId)} className="w-full rounded-2xl border-2 border-blush bg-white px-4 py-3 text-base outline-none">
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </select>
          <MoneyInput value={price} onChange={setPrice} placeholder="Precio (opcional)" />
          <Btn onClick={save} disabled={!name.trim()}>Guardar ✨</Btn>
        </div>
      </Sheet>
    </div>
  );
}

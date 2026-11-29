'use client';
import { motion } from 'framer-motion';

export const CATS = {
  blackStand: '/cats/cat-black-stand.png',
  tabbySit: '/cats/cat-tabby-sit.png',
  blackLie: '/cats/cat-black-lie.png',
  blackSit: '/cats/cat-black-sit.png',
  tabbyHead: '/cats/cat-tabby-head.png',
  tabbySide: '/cats/cat-tabby-side.png',
} as const;

export type CatName = keyof typeof CATS;

export const DIVIDER_CATS: CatName[] = ['tabbySit', 'blackStand', 'blackSit', 'tabbySide'];

export function CatSticker({ name, className = '' }: { name: CatName; className?: string }) {
  return (
    <img
      src={CATS[name]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}

export function CatDivider({ index }: { index: number }) {
  const name = DIVIDER_CATS[index % DIVIDER_CATS.length];
  return (
    <div className="col-span-2 flex items-center gap-3 py-1" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-bubble/40 to-bubble/60" />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.25 }}
      >
        <CatSticker name={name} className="h-12 w-12 drop-shadow-sm" />
      </motion.div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-bubble/40 to-bubble/60" />
    </div>
  );
}

const BACKDROP_SPOTS: { name: CatName; pos: string; size: string; delay: number; tilt: number }[] = [
  { name: 'tabbySit', pos: 'top-20 left-4 lg:left-12 xl:left-24', size: 'w-24 lg:w-32', delay: 0, tilt: -4 },
  { name: 'blackStand', pos: 'top-[43%] -translate-y-1/2 left-3 lg:left-10 xl:left-20', size: 'w-24 lg:w-32', delay: 0.6, tilt: 3 },
  { name: 'blackLie', pos: 'bottom-24 left-5 lg:left-14 xl:left-24', size: 'w-28 lg:w-36', delay: 1.1, tilt: -2 },
  { name: 'blackSit', pos: 'top-20 right-4 lg:right-12 xl:right-24', size: 'w-24 lg:w-32', delay: 0.4, tilt: 4 },
  { name: 'tabbySide', pos: 'top-[43%] -translate-y-1/2 right-4 lg:right-12 xl:right-24', size: 'w-24 lg:w-32', delay: 0.9, tilt: -3 },
  { name: 'tabbyHead', pos: 'bottom-24 right-6 lg:right-16 xl:right-28', size: 'w-20 lg:w-28', delay: 1.4, tilt: 5 },
];

export function PageCatsBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden select-none md:block" aria-hidden="true">
      {BACKDROP_SPOTS.map(({ name, pos, size, delay, tilt }) => (
        <motion.div
          key={name}
          className={`absolute ${pos} ${size} opacity-85`}
          animate={{ y: [0, -7, 0], rotate: [tilt, tilt + 2, tilt] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay }}
        >
          <CatSticker name={name} className="h-auto w-full drop-shadow-md" />
        </motion.div>
      ))}
    </div>
  );
}

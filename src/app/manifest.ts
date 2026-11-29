import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kiosco de Luz', short_name: 'Kiosco Luz', start_url: '/', display: 'standalone',
    background_color: '#FFF5F8', theme_color: '#EC4899',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}

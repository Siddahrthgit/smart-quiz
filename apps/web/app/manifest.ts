import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'IIA — Integrated Intelligence Agent',
    short_name: 'IIA',
    description: 'Your AI workspace with Dia AI, learning, creation and business tools.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'any',
    background_color: '#090d18',
    theme_color: '#090d18',
    categories: ['productivity', 'education', 'business'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}

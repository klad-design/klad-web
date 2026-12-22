import { datalaneMedia } from '@/app/work/datalane/media'

export const cases = [
  {
    title: 'Datalane',
    info: ['GTM & Data', 'USA', '2025', '10 months'],
    tags: ['Branding', 'Sound & motion', 'Web'],
    image: `${datalaneMedia}/preview.avif`,
    slug: 'datalane',
    description: [
      'Datalane had technology for finding and organising local-business data, but no established brand or website. It needed to earn enterprise buyers’ trust and stand apart from Clay’s more playful approach.',
      'Klad designed Datalane’s complete brand identity, website and product experience. The system centres on a dot, representing a data point and a business on a map.',
    ],
  },
  {
    title: 'Circus',
    info: ['Robotics', 'Germany', '2024', '6 weeks'],
    tags: ['Web design', '3D & Motion', 'Webflow'],
    image: '/images/circus/circus.avif',
    slug: 'circus',
    description: [
      'After rebranding, Circus Group needed a full revamp of their website to match the new visual language of the company.',
      'We\'ve completely redesigned the client’s existing website, adding a strong product focus with 3D visualisation of the robot and motion design.',
    ],
  },
  {
    title: 'Stars+Honey',
    info: ['Food & Beverage', 'United States', '2026', '20 weeks'],
    tags: ['Product 3D', 'Brand motion', 'Packaging'],
    image: '/images/stars-honey/s+h.avif',
    slug: 'stars-honey',
    description: [
      'Stars+Honey needed product visuals for regular social content, new flavors and seasonal campaigns.',
      'We modelled wrapped bars, unwrapped bars and packaging, with ingredient renders and animations for each flavor.',
    ],
  },
  {
    title: 'Linux Mint',
    info: ['Open-source software', 'Worldwide', '2024', '3 weeks'],
    tags: ['Brand identity', 'UI/UX', 'Brand motion'],
    image: '/images/linux-mint/linux-mint.avif',
    slug: 'linux-mint',
    description: [
      'An independent visual identity concept for Linux Mint, covering the logo, colors, typography, website and desktop interface.',
      'We proposed a consistent design foundation built around Mint’s existing character.',
    ],
  },
  {
    title: 'Shareio',
    info: ['Creator economy & Web3', 'United States', '2025', '9 weeks'],
    tags: ['Branding', '3D & Motion', 'UI/UX'],
    image: '/images/shareio/shareio.avif',
    slug: 'shareio',
    description: [
      'Product launch with a strict two-month deadline. No visual assets, no copy and a wide range of use cases to cover. The brand had to feel authentic, creator-first and flexible enough to grow fast.',
      'We\'ve created identity driven by parametrised motion. Expressive typography layered with 3D elements, shaped into a cohesive system across web and product.',
    ],
  },
  {
    title: 'Chainviz',
    info: ['Web3 & Blockchain', 'Turkey', '2022', '19 weeks'],
    tags: ['UI/UX', 'Brand identity', '3d'],
    image: '/images/chainviz/chainviz.avif',
    slug: 'chainviz',
    description: [
      'W3F funded project to create a realtime WebGL Polkadot and Kusama validator ecosystem visualisation, including parachain views and validator explorer.',
      'We\'ve created a brand concept suitable for a minimalistic data visualisation. Developed a 3D model to display the validator space. Assembled panel-based web app UI/UX.',
    ],
  },
] as const

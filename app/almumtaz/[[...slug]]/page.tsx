import type { Metadata } from 'next';
import { AlMumtazHost } from '@/components/AlMumtazHost';

export const metadata: Metadata = {
  title:
    'Al Mumtaz Group Of Electronics | Affordable Home Appliances & Easy Monthly Installments',
  description:
    'Shop genuine Air Conditioners, Refrigerators, 4K QLED TVs, Washers, Kitchen Appliances, Water Geysers, Mobile Phones & Electric Scooters from Al Mumtaz Group of Electronics across Pakistan with Cash on Delivery and Easy Monthly Installments.',
  icons: {
    icon: '/almumtaz-assets/favicon.svg',
  },
  openGraph: {
    title:
      'Al Mumtaz Group Of Electronics | Affordable Home Appliances & Easy Monthly Installments',
    description:
      "Pakistan's trusted home appliances & electronics retail network with Cash on Delivery and Easy Monthly Installments (Min. 25% Down Payment).",
    type: 'website',
  },
};

export default function AlMumtazCatchAllPage() {
  return <AlMumtazHost />;
}

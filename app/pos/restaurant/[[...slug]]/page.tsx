import type { Metadata } from 'next';
import { PosApp } from '@/src/pos/PosApp';

export const metadata: Metadata = {
  title: 'Restaurant POS System | Zaid Ashiq',
  description:
    'Tactical Gaming-HUD Restaurant POS Terminal with live table management, PKR kitchen billing, and receipt printing — Developed by Zaid Ashiq (+92329993119).',
};

export default function RestaurantPosPage() {
  return <PosApp />;
}

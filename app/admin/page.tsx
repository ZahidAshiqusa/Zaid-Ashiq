import { getAdminAuthStatus } from '@/lib/adminAuth';
import { AdminPortalClient } from '@/components/AdminPortalClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const initialAuthStatus = await getAdminAuthStatus();
  return <AdminPortalClient initialAuthStatus={initialAuthStatus} />;
}

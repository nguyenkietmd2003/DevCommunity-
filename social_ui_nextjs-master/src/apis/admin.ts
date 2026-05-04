import { baseApi } from './constant';
import { IAdminDashboard } from 'src/interface/admin';

export function getDashboard() {
  return baseApi<IAdminDashboard>({
    method: 'GET',
    url: '/admin/dashboard',
  });
}

export function broadcastNotification(data: { tieuDe: string; noiDung: string }) {
  return baseApi<{ success: boolean; sentCount: number }>({
    method: 'POST',
    url: '/admin/notifications/broadcast',
    data,
  });
}

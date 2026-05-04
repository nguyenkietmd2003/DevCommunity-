import { IThongBao } from 'src/interface/notification';
import { baseApi } from './constant';

export const NOTIFICATION_API = {
  urlGetList: '/notifications',
  urlMarkRead: '/notifications/read',
  urlDelete: '/notifications/delete',
};

export function getNotifications() {
  return baseApi<IThongBao[]>({
    method: 'GET',
    url: NOTIFICATION_API.urlGetList,
  });
}

export function markNotificationRead(notificationId?: string) {
  return baseApi<{ success: boolean }>({
    method: 'POST',
    url: NOTIFICATION_API.urlMarkRead,
    data: { notificationId },
  });
}

export function deleteNotification(notificationId: string) {
  return baseApi<{ success: boolean }>({
    method: 'POST',
    url: NOTIFICATION_API.urlDelete,
    data: { notificationId },
  });
}

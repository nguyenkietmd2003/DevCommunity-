const onlineUsers = new Map<string, Set<string>>();
const dailyOnlineUsers = new Map<string, Set<string>>();
const hourlyOnlineUsers = new Map<string, Set<string>>();

const formatDateKey = (date: Date) => date.toISOString().slice(0, 10);

const formatHourKey = (date: Date) => `${formatDateKey(date)} ${date.getHours().toString().padStart(2, '0')}:00`;

const trackOnlineUser = (userId: string) => {
  const now = new Date();
  const dayKey = formatDateKey(now);
  const hourKey = formatHourKey(now);

  if (!dailyOnlineUsers.has(dayKey)) {
    dailyOnlineUsers.set(dayKey, new Set());
  }
  if (!hourlyOnlineUsers.has(hourKey)) {
    hourlyOnlineUsers.set(hourKey, new Set());
  }

  dailyOnlineUsers.get(dayKey)!.add(userId);
  hourlyOnlineUsers.get(hourKey)!.add(userId);
};

const getPreviousDate = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date;
};

export const addUser = (userId: string, socketId: string) => {
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }
  onlineUsers.get(userId)!.add(socketId);
  trackOnlineUser(userId);
};

export const removeUser = (userId: string, socketId: string) => {
  const sockets = onlineUsers.get(userId);
  if (!sockets) return;

  sockets.delete(socketId);
  if (sockets.size === 0) {
    onlineUsers.delete(userId);
  }
};

export const getOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};

export const getOnlineConnectionsCount = () => {
  return Array.from(onlineUsers.values()).reduce((total, sockets) => total + sockets.size, 0);
};

export const isOnline = (userId: string) => {
  return onlineUsers.has(userId);
};

export const getUserSocketIds = (userId: string) => {
  return Array.from(onlineUsers.get(userId) ?? []);
};

export const getOnlineStats = () => {
  const today = formatDateKey(new Date());
  const daily = Array.from({ length: 24 }, (_, hour) => {
    const key = `${today} ${hour.toString().padStart(2, '0')}:00`;

    return {
      label: `${hour.toString().padStart(2, '0')}:00`,
      value: hourlyOnlineUsers.get(key)?.size || 0,
    };
  });

  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = getPreviousDate(6 - index);
    const key = formatDateKey(date);

    return {
      label: key,
      value: dailyOnlineUsers.get(key)?.size || 0,
    };
  });

  return {
    currentUserIds: getOnlineUsers(),
    totalUsers: getOnlineUsers().length,
    totalConnections: getOnlineConnectionsCount(),
    daily,
    weekly,
  };
};


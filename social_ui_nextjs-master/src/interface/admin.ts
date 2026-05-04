import { IDataPost } from "./post";

export interface IAdminUser {
  _id: string;
  id?: string;
  username?: string;
  fullName?: string;
  email?: string;
  createdAt?: string;
  isOnline?: boolean;
  voteCount?: number;
}

export interface IAdminChartPoint {
  label: string;
  value: number;
}

export interface IAdminDashboard {
  summary: {
    usersCount: number;
    postsCount: number;
    onlineUsersCount: number;
    onlineConnectionsCount: number;
  };
  users: IAdminUser[];
  posts: IDataPost[];
  online: {
    currentUserIds: string[];
    totalUsers: number;
    totalConnections: number;
    daily: IAdminChartPoint[];
    weekly: IAdminChartPoint[];
  };
}
export type ChatConnectionStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

export interface IChatUser {
  _id?: string;
  id?: string;
  roomId?: string;
  fullName?: string;
  username?: string;
  email?: string;
  avatar?: string;
  voteCount?: number;
  isVotedByMe?: boolean;
}

export interface IChatMessage {
  id: string;
  roomId?: string;
  senderId?: string;
  senderName?: string;
  content: string;
  createdAt: string;
  isSelf?: boolean;
}

export interface IChatRoom {
  _id?: string;
  id?: string;
  roomId?: string;
  type?: string;
  members?: IChatUser[];
  users?: IChatUser[];
  participantIds?: string[];
  lastMessage?: IChatMessage;
}

export interface IJoinRoomPayload {
  roomId: string;
  userId?: string;
}

export interface ISendMessagePayload {
  roomId: string;
  content: string;
  senderId?: string;
}

export interface IFindPrivateRoomPayload {
  targetUserId: string;
}

export interface ICreatePrivateRoomPayload {
  targetUserId: string;
}

export interface ICreateMessagePayload {
  chatRoomId: string;
  content: string;
}

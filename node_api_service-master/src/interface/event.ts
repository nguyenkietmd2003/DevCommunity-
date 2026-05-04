import { ObjectId } from 'mongodb';
import { ESortOrder } from './enum';

export interface IEvent {
  _id?: ObjectId;
  logo: string[];
  name: string;
  CTATitle: string;
  registerButton: string;
  isOngoing: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export interface IEventFilter {
  keyword?: string;
  ids?: string[];
  isOngoing?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
  order?: ESortOrder;
}

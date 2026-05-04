import to from 'await-to-js';
import { ClientSession, Db, MongoClient } from 'mongodb';

import { IConfig, IMongoSettings } from 'interface';
import { logger } from 'logger';
import { delayFunction } from 'utils';
import { MongoChat_Room, MongoEvent, MongoMessage, MongoPost, MongoUser } from './mongo';
import { MongoAuth } from './mongo/auth';
import { MongoComment } from './mongo/comment';
import { MongoNotification } from './mongo/notification';
import { MongoPostLike } from './mongo/post_like';
import { MongoTag } from './mongo/tag';
import { MongoAuthorVote } from './mongo/author_vote';

const DB_PING_ATTEMPTS = 5;
const DB_PING_TIMEOUT_SECS = 10;

class MongoStores {
  clientSession?: ClientSession;
  event?: MongoEvent;
  user?: MongoUser;
  auth?: MongoAuth;
  comment?: MongoComment;
  chat_rooms?: MongoChat_Room;
  message?: MongoMessage;
  notification?: MongoNotification;
  post_like?: MongoPostLike;
  author_vote?: MongoAuthorVote;
  post?: MongoPost;
  tag?: MongoTag;
}

export default class MongoStore {
  private static instance: MongoStore;
  client: MongoClient;
  config: IMongoSettings;
  stores: MongoStores;
  db?: Db;

  private constructor(mongoConfig: IMongoSettings) {
    this.config = mongoConfig;
    this.client = new MongoClient(`${this.config.mongoUri}`);
    this.stores = new MongoStores();
  }

  static async getInstance(config: IConfig) {
    if (!this.instance) {
      this.instance = new MongoStore(config.mongoSettings);
      await this.instance.start();
    }

    return this.instance;
  }

  setup = async () => {
    for (let i = 0; i < DB_PING_ATTEMPTS; i += 1) {
      const [error] = await to(this.client.connect());

      if (!error) {
        logger.info('Connect MongoDB successfully!');
        this.db = this.client.db(this.config.mongoDatabase);
        break;
      }

      if (i === DB_PING_ATTEMPTS - 1) {
        throw error;
      }

      logger.error(`Connect MongoDB fail at time ${i + 1}: ${error?.message}`);
      await delayFunction(DB_PING_TIMEOUT_SECS * 1000);
    }
  };

  start = async () => {
    await this.setup();

    if (this.db) {
      this.stores.event = new MongoEvent(this.db);
      this.stores.user = new MongoUser(this.db);
      this.stores.auth = new MongoAuth(this.db);
      this.stores.post = new MongoPost(this.db);
      this.stores.chat_rooms = new MongoChat_Room(this.db);
      this.stores.message = new MongoMessage(this.db);
      this.stores.notification = new MongoNotification(this.db);
      this.stores.post_like = new MongoPostLike(this.db);
      this.stores.author_vote = new MongoAuthorVote(this.db);
      this.stores.comment = new MongoComment(this.db);
      this.stores.comment = new MongoComment(this.db);
      this.stores.tag = new MongoTag(this.db);
    }
  };

  close = async () => {
    if (this.client) {
      await this.client.close();
    }
  };

  startSession = () => {
    const session = this.client.startSession();
    session.startTransaction();

    return session;
  };

  endSession = async (session: ClientSession) => {
    await session.commitTransaction();
    session.endSession();
  };

  abortSession = async (session?: ClientSession) => {
    if (!session) return;

    await session.abortTransaction();
    session.endSession();
  };

  dropDatabase = async () => {
    await this.db?.dropDatabase();
  };

  database = () => this.db;

  event() {
    if (!this.stores.event) {
      throw new Error('Event Store is not setup yet');
    }
    return this.stores.event;
  }
  user() {
    if (!this.stores.user) {
      throw new Error('User store is not setup yet');
    }
    return this.stores.user;
  }
  auth() {
    if (!this.stores.auth) {
      throw new Error('Auth store is not setup yet');
    }
    return this.stores.auth;
  }
  comment() {
    if (!this.stores.comment) {
      throw new Error('Comment store is not setup yet');
    }
    return this.stores.comment;
  }
  post() {
    if (!this.stores.post) {
      throw new Error('Post store is not setup yet');
    }
    return this.stores.post;
  }
  post_like() {
    if (!this.stores.post_like) {
      throw new Error('Post like store is not setup yet');
    }
    return this.stores.post_like;
  }
  author_vote() {
    if (!this.stores.author_vote) {
      throw new Error('Author vote store is not setup yet');
    }
    return this.stores.author_vote;
  }
  message() {
    if (!this.stores.message) {
      throw new Error('Message store is not setup yet');
    }
    return this.stores.message;
  }
  notification() {
    if (!this.stores.notification) {
      throw new Error('Notification store is not setup yet');
    }
    return this.stores.notification;
  }
  chat_room() {
    if (!this.stores.chat_rooms) {
      throw new Error('Chat_Room store is not setup yet');
    }
    return this.stores.chat_rooms;
  }
  tag() {
    if (!this.stores.tag) {
      throw new Error('Tag store is not setup yet');
    }
    return this.stores.tag;
  }
}

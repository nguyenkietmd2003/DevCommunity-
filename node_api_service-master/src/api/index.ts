import { Request, Response, NextFunction, Router } from 'express';

import { Server } from 'server';
import { logger } from 'logger';
import * as apiV1 from './rest/v1';
import * as apiV2 from './rest/v2';

export type Context = Server;

class BaseRoutes {
  private root: Router;
  private v1: Router = Router();
  private v2: Router = Router();

  upload: Router = Router();
  events: Router = Router();
  users: Router = Router();
  auths: Router = Router();
  comment: Router = Router();
  post: Router = Router();
  message: Router = Router();
  notification: Router = Router();
  admin: Router = Router();
  chat_room: Router = Router();
  tag: Router = Router();

  constructor(rootRouter: Router) {
    this.root = rootRouter;
    // this.root.use('/v1', this.v1);
    // this.v1.use('/upload', this.upload);
    // this.v1.use('/events', this.events);
    this.root.use('/v2', this.v2);
    this.v2.use('/users', this.users);
    this.v2.use('/comments', this.comment);
    this.v2.use('/auths', this.auths);
    this.v2.use('/posts', this.post);
    this.v2.use('/messages', this.message);
    this.v2.use('/notifications', this.notification);
    this.v2.use('/admin', this.admin);
    this.v2.use('/chat_rooms', this.chat_room);
    this.v2.use('/tags', this.tag);
  }
}

export class API {
  baseRoutes: BaseRoutes;
  server: Server;

  constructor(server: Server) {
    this.server = server;
    this.baseRoutes = new BaseRoutes(server.rootRouter);
  }

  setup = () => {
    // apiV1.initUpload(this);
    // apiV1.initEvent(this);
    apiV2.initUser(this);
    apiV2.initAuth(this);
    apiV2.initPost(this);
    apiV2.initComment(this);
    apiV2.initMessage(this);
    apiV2.initNotification(this);
    apiV2.initAdmin(this);
    apiV2.initChat_Room(this);
    apiV2.initTag(this);

    logger.info('Setup api success!');
  };

  handler = (
    h: (ctx: Context, r: Request<any, any, any, any>, w: Response, n: NextFunction) => void,
  ) => {
    return (req: Request, res: Response, next: NextFunction) => {
      h(this.server, req, res, next);
    };
  };
}

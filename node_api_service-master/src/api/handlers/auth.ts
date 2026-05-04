import { Context } from 'api';
import { UserApp } from 'app';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AppError } from 'model';
import jwt from 'jsonwebtoken';
import { Auths } from 'model/auth';
import { ObjectId } from 'mongodb';
import { AuthApp } from 'app/auth';

const where = 'Handlers.auth';

export async function test(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = { a: 1, b: 2 };

    res.json(data);
  } catch (error) {
    next(error);
  }
}

export async function Login(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;
    console.log(body);

    //check email
    const user = await new UserApp(ctx).getByEmail(body.email);
    if (!user)
      throw new AppError({
        id: `${where}.Login`,
        message: 'Email is not found',
        statusCode: StatusCodes.NOT_FOUND,
      });
    if (user.password !== body.password) {
      throw new AppError({
        id: `${where}.Login`,
        message: 'Password is not correct',
        statusCode: StatusCodes.NOT_FOUND,
      });
    }
    const payload = {
      _id: new ObjectId(user._id),
      email: user.email,
    };
    console.log(payload);
    const accessToken = jwt.sign(payload, 'jwt_secret', { expiresIn: '1d' });
    const refreshToken = jwt.sign(payload, 'refresh_secret', { expiresIn: '7d' });

    const refresh_token = new Auths({
      _id: new ObjectId(),
      userId: new ObjectId(user._id),
      token: refreshToken,
      userAgent: '',
      ip: '',
      expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    });
    const result = await new AuthApp(ctx).create(refresh_token);
    res.json({
      userId: payload._id,
      email: payload.email,
      accessToken: accessToken,
      refreshToken: refreshToken,
    });
  } catch (error) {
    next(error);
  }
}

export async function checkVerifyPayload(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const refresh_token = req.body;

  const verifyPayload = jwt.verify(refresh_token.refresh_token, 'refresh_secret');

  res.json(verifyPayload);

  //  1. client gửi refreshToken

  // 2. verify JWT → lấy userId

  // 3. query DB:
  //    token = refreshToken
  //    userId = payload.userId
  //    isRevoked = false

  // 4. check expire

  // 5. tạo accessToken mới

  // 6. rotate refreshToken:
  //    - revoke token cũ
  //    - insert token mới (plain)

  // 7. return token mới

  //
  //   {
  //     "_id": "69bb818ebe60cbe687b2f343",
  //     "email": "vana@gmail.com",
  //     "iat": 1775230827,
  //     "exp": 1775835627
  // }
}

export async function test2(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body;
    const checkRToken = await new AuthApp(ctx).refreshToken(body);

    res.json(checkRToken);
  } catch (error) {
    next(error);
  }
}

export async function refresh_token(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { refresh_token } = req.body;

    const response = await new AuthApp(ctx).refreshToken(refresh_token);
    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function authenticate(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers['authorization'] as string;
    const response = await new AuthApp(ctx).authenticate(authHeader);
    res.json(response);
  } catch (error) {
    next(error);
  }
}

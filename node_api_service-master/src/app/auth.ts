import { ObjectId } from 'mongodb';
import { Auths } from 'model/auth';
import BaseApp from './base';
import { AppError } from 'model';
import { StatusCodes } from 'http-status-codes';
import jwt, { JwtPayload } from 'jsonwebtoken';

const where = 'App.auth';

export class AuthApp extends BaseApp {
  async create(data: Auths) {
    try {
      const result = this.getStore().auth().createOne(data);
      return result;
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create RefreshToken fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async refreshToken(refresh_token: string) {
    try {
      if (!refresh_token) {
        throw new AppError({
          id: `${where}.refresh_token`,
          message: 'refresh_token is not found',
          statusCode: StatusCodes.UNAUTHORIZED,
        });
      }
      const decoded = jwt.verify(refresh_token, 'refresh_secret') as JwtPayload;
      const tokenInDB = await this.getStore().auth().findOne({ token: refresh_token });
      if (!tokenInDB) {
        throw new AppError({
          id: `${where}.refresh_token`,
          message: 'refresh_token is not exist database',
          statusCode: StatusCodes.NOT_FOUND,
        });
      }
      const newAccessToken = jwt.sign({ _id: decoded._id }, 'jwt_secret', { expiresIn: '1d' });
      return {
        access_token: newAccessToken,
      };
    } catch (error) {
      throw new AppError({
        id: `${where}.create`,
        message: 'Create RefreshToken fail',
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async authenticate(accesstoken: string) {
    try {
      const token = accesstoken && accesstoken.split(' ')[1];

      if (!token) {
        throw new AppError({
          id: `${where}.authenticate`,
          message: 'No token',
          statusCode: StatusCodes.BAD_REQUEST,
        });
      }

      const decoded = jwt.verify(token, 'jwt_secret') as any;

      if (!decoded._id) {
        throw new AppError({
          id: `${where}.authenticate`,
          message: 'Invalid token payload',
          statusCode: StatusCodes.UNAUTHORIZED,
        });
      }

      const user = await this.getStore()
        .user()
        .findOne({
          _id: new ObjectId(decoded._id),
        });

      if (!user) {
        throw new AppError({
          id: `${where}.authenticate`,
          message: 'User not found',
          statusCode: StatusCodes.NOT_FOUND,
        });
      }

      return {
        _id: user._id,
        email: user.email,
      };
    } catch (error) {
      throw new AppError({
        id: `${where}.authenticate`,
        message: 'authenticate fail',
        statusCode: StatusCodes.UNAUTHORIZED,
        detail: error,
      });
    }
  }
}

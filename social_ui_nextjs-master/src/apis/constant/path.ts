import { currentVersion } from './index';

const PREFIX_IDENTITY_PATH = `${process.env.API_PREFIX_IDENTITY}/${currentVersion}`;

const PREFIX_CHECKIN_PATH = `${process.env.API_PREFIX_CHECKIN}/${currentVersion}`;

const OTP_PATH = `${PREFIX_IDENTITY_PATH}/otp`;

const USER_PATH = `${PREFIX_IDENTITY_PATH}/users`;

const AUTH_PATH = `${PREFIX_IDENTITY_PATH}/system_users`;

const UPLOAD_PATH = `${process.env.API_PREFIX_CHECKIN}/v1/upload`;

export { PREFIX_IDENTITY_PATH, OTP_PATH, AUTH_PATH, USER_PATH, UPLOAD_PATH, PREFIX_CHECKIN_PATH };

export interface IFormLogin {
  email: string;
  password: string;
}

export interface IFormForgotPassword {
  username: string;
}

export interface IFormNewPassword {
  newPassword: string;
  confirmNewPassword: string;
}

export interface IResponseError {
  id: string;
  message: string;
  statusCode: number;
}

//<- DTO request
export interface CreateUserDTO {
  email: string;
  password: string;
  username: string;
}
export interface UpdateUserDTO {
  email?: string;
  password?: string;
  username?: string;
}

//<- DTO response

export interface UserResponseDTO {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
}

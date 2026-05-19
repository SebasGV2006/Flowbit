import { AuthUser } from './auth-user.type';

export type AuthResponse = {
  accessToken: string;
  user: AuthUser;
};

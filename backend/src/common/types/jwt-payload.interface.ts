export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface JwtPayload {
  sub: string; // user id
  username: string;
  email: string;
  role: UserRole;
}

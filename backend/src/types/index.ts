import type { Request } from 'express';

export interface AuthedRequest extends Request {
  userId?: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

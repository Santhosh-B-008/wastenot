import { Request } from 'express';
import { Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  organizationName?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserRequest extends Request {
  user?: IUser;
}

export interface AuthRequest extends Request {
  user?: IUser;
}
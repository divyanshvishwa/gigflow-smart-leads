import { Schema, model, type Document, type Model, type HydratedDocument } from 'mongoose';
import { USER_ROLES, type UserRole } from '../../common/types/roles';

export interface UserDoc extends Document {
  _id: import('mongoose').Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'sales', required: true },
  },
  { timestamps: true },
);

export type UserHydrated = HydratedDocument<UserDoc>;
export const UserModel: Model<UserDoc> = model<UserDoc>('User', userSchema);

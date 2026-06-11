import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  firebaseId: string;
  name: string;
  email: string;
  enrollmentNo?: string;
  branch: string;
  cgpa: number;
  category: 'General' | 'OBC' | 'SC' | 'ST';
  monthlyBudgetLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firebaseId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    enrollmentNo: {
      type: String,
    },
    branch: {
      type: String,
      required: true,
    },
    cgpa: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['General', 'OBC', 'SC', 'ST'],
    },
    monthlyBudgetLimit: {
      type: Number,
      default: 5000,
    },
  },
  {
    timestamps: true,
  }
);

export const User = model<IUser>('User', userSchema);
export default User;

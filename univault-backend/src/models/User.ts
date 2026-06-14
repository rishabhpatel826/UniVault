import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  firebaseUid: string;
  name: string;
  userId: string;
  profileCompleted: boolean;
  academicCGPA?: number;
  familyIncomeLimit?: string;
  reservationCategory?: string;
  homeStateAffiliation?: string;
  monthlyBudgetLimit?: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
      unique: true,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    academicCGPA: {
      type: Number,
    },
    familyIncomeLimit: {
      type: String,
    },
    reservationCategory: {
      type: String,
    },
    homeStateAffiliation: {
      type: String,
    },
    monthlyBudgetLimit: {
      type: Number,
      default: 20000,
    },
  },
  {
    timestamps: true,
  }
);

export const User = model<IUser>('User', userSchema);
export default User;

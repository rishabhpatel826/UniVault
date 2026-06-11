import { Schema, model, Document, Types } from 'mongoose';

export interface IExpense extends Document {
  userId: Types.ObjectId;
  title: string;
  amount: number;
  category: 'Food' | 'Rent' | 'Books' | 'Entertainment' | 'Travel' | 'Other';
  date: Date;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Food', 'Rent', 'Books', 'Entertainment', 'Travel', 'Other'],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index on userId and date for optimized query filtering by month
expenseSchema.index({ userId: 1, date: -1 });

export const Expense = model<IExpense>('Expense', expenseSchema);
export default Expense;

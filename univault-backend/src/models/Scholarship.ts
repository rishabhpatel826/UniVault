import { Schema, model, Document } from 'mongoose';

export interface IScholarship extends Document {
  title: string;
  provider: string;
  amount: number;
  deadline: Date;
  criteria: {
    minCgpa: number;
    maxIncome: number;
    allowedCategories: string[];
    genderSpecific: 'Male' | 'Female' | 'All';
  };
  applicationLink: string;
  createdAt: Date;
  updatedAt: Date;
}

const scholarshipSchema = new Schema<IScholarship>(
  {
    title: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
    },
    criteria: {
      minCgpa: {
        type: Number,
        required: true,
      },
      maxIncome: {
        type: Number,
        required: true,
      },
      allowedCategories: {
        type: [String],
        required: true,
      },
      genderSpecific: {
        type: String,
        required: true,
        enum: ['Male', 'Female', 'All'],
        default: 'All',
      },
    },
    applicationLink: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Scholarship = model<IScholarship>('Scholarship', scholarshipSchema);
export default Scholarship;

import { Schema, model, Document, Types } from 'mongoose';

export interface IInternship extends Document {
  userId: Types.ObjectId;
  companyName: string;
  roleTitle: string;
  status: 'Wishlist' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected';
  deadline: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const internshipSchema = new Schema<IInternship>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    roleTitle: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['Wishlist', 'Applied', 'Interviewing', 'Offer', 'Rejected'],
      default: 'Wishlist',
    },
    deadline: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Internship = model<IInternship>('Internship', internshipSchema);
export default Internship;

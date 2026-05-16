import { Schema, model, type Document, type Model, type Types } from 'mongoose';
import { LEAD_SOURCES, LEAD_STATUSES, type LeadSource, type LeadStatus } from './leads.types';

export interface LeadDoc extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
  ownerId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<LeadDoc>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    status: { type: String, enum: LEAD_STATUSES, required: true, default: 'New' },
    source: { type: String, enum: LEAD_SOURCES, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true },
);

leadSchema.index({ name: 'text', email: 'text' });
leadSchema.index({ status: 1, source: 1, createdAt: -1 });

export const LeadModel: Model<LeadDoc> = model<LeadDoc>('Lead', leadSchema);

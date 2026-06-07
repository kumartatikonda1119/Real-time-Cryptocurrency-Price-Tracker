import mongoose, { Schema, Document } from 'mongoose';

export interface IAlert extends Document {
  userId: mongoose.Types.ObjectId;
  coinId: string;
  coinName: string;
  targetPrice: number;
  direction: 'above' | 'below';
  isActive: boolean;
  triggered: boolean;
  triggeredAt?: Date;
  createdAt: Date;
}

const alertSchema = new Schema<IAlert>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    coinId: {
      type: String,
      required: [true, 'Coin ID is required'],
    },
    coinName: {
      type: String,
      required: true,
    },
    targetPrice: {
      type: Number,
      required: [true, 'Target price is required'],
      min: [0, 'Price must be positive'],
    },
    direction: {
      type: String,
      enum: ['above', 'below'],
      required: [true, 'Direction is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    triggered: {
      type: Boolean,
      default: false,
    },
    triggeredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

alertSchema.index({ userId: 1, isActive: 1 });
alertSchema.index({ coinId: 1, isActive: 1 });

export const Alert = mongoose.model<IAlert>('Alert', alertSchema);

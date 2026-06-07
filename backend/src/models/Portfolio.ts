import mongoose, { Schema, Document } from 'mongoose';

export interface IPortfolioHolding {
  coinId: string;
  coinName: string;
  amount: number;
  avgBuyPrice: number;
}

export interface IPortfolio extends Document {
  userId: mongoose.Types.ObjectId;
  holdings: IPortfolioHolding[];
  createdAt: Date;
  updatedAt: Date;
}

const portfolioSchema = new Schema<IPortfolio>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    holdings: [
      {
        coinId: { type: String, required: true },
        coinName: { type: String, required: true },
        amount: { type: Number, required: true, min: 0 },
        avgBuyPrice: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

portfolioSchema.index({ userId: 1 });

export const Portfolio = mongoose.model<IPortfolio>('Portfolio', portfolioSchema);

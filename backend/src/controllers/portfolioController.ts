import { Response } from 'express';
import { Portfolio } from '../models/Portfolio';
import { AuthRequest } from '../middleware/auth';

export const getPortfolio = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let portfolio = await Portfolio.findOne({ userId: req.user!.id });
    if (!portfolio) {
      portfolio = await Portfolio.create({ userId: req.user!.id, holdings: [] });
    }
    res.json({ success: true, data: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch portfolio' });
  }
};

export const addHolding = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coinId, coinName, amount, avgBuyPrice } = req.body;
    let portfolio = await Portfolio.findOne({ userId: req.user!.id });

    if (!portfolio) {
      portfolio = await Portfolio.create({ userId: req.user!.id, holdings: [] });
    }

    const existingIndex = portfolio.holdings.findIndex((h) => h.coinId === coinId);
    if (existingIndex >= 0) {
      const existing = portfolio.holdings[existingIndex];
      const totalAmount = existing.amount + amount;
      const totalCost = existing.amount * existing.avgBuyPrice + amount * avgBuyPrice;
      portfolio.holdings[existingIndex].amount = totalAmount;
      portfolio.holdings[existingIndex].avgBuyPrice = totalCost / totalAmount;
    } else {
      portfolio.holdings.push({ coinId, coinName, amount, avgBuyPrice });
    }

    await portfolio.save();
    res.json({ success: true, data: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add holding' });
  }
};

export const updateHolding = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coinId } = req.params;
    const { amount, avgBuyPrice } = req.body;
    const portfolio = await Portfolio.findOne({ userId: req.user!.id });

    if (!portfolio) {
      res.status(404).json({ success: false, message: 'Portfolio not found' });
      return;
    }

    const holdingIndex = portfolio.holdings.findIndex((h) => h.coinId === coinId);
    if (holdingIndex < 0) {
      res.status(404).json({ success: false, message: 'Holding not found' });
      return;
    }

    if (amount !== undefined) portfolio.holdings[holdingIndex].amount = amount;
    if (avgBuyPrice !== undefined) portfolio.holdings[holdingIndex].avgBuyPrice = avgBuyPrice;

    await portfolio.save();
    res.json({ success: true, data: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update holding' });
  }
};

export const removeHolding = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coinId } = req.params;
    const portfolio = await Portfolio.findOne({ userId: req.user!.id });

    if (!portfolio) {
      res.status(404).json({ success: false, message: 'Portfolio not found' });
      return;
    }

    portfolio.holdings = portfolio.holdings.filter((h) => h.coinId !== coinId);
    await portfolio.save();
    res.json({ success: true, data: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove holding' });
  }
};

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';

export const getWatchlist = async (req: AuthRequest, res: Response): Promise<void> => {
  const user = req.user!;
  res.json({ success: true, data: user.watchlist });
};

export const addToWatchlist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coinId } = req.body;
    const user = req.user!;

    if (user.watchlist.includes(coinId)) {
      res.status(400).json({ success: false, message: 'Coin already in watchlist' });
      return;
    }

    user.watchlist.push(coinId);
    await user.save();
    res.json({ success: true, data: user.watchlist });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add to watchlist' });
  }
};

export const removeFromWatchlist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coinId } = req.params;
    const user = req.user!;

    user.watchlist = user.watchlist.filter((id) => id !== coinId);
    await user.save();
    res.json({ success: true, data: user.watchlist });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove from watchlist' });
  }
};

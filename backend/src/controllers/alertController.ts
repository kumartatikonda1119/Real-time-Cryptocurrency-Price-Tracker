import { Response } from 'express';
import { Alert } from '../models/Alert';
import { AuthRequest } from '../middleware/auth';

export const getAlerts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const alerts = await Alert.find({ userId: req.user!.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch alerts' });
  }
};

export const createAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coinId, coinName, targetPrice, direction } = req.body;
    const alert = await Alert.create({
      userId: req.user!.id,
      coinId,
      coinName,
      targetPrice,
      direction,
    });
    res.status(201).json({ success: true, data: alert });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create alert' });
  }
};

export const updateAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const alert = await Alert.findOneAndUpdate(
      { _id: id, userId: req.user!.id },
      req.body,
      { new: true }
    );
    if (!alert) {
      res.status(404).json({ success: false, message: 'Alert not found' });
      return;
    }
    res.json({ success: true, data: alert });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update alert' });
  }
};

export const deleteAlert = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const alert = await Alert.findOneAndDelete({ _id: id, userId: req.user!.id });
    if (!alert) {
      res.status(404).json({ success: false, message: 'Alert not found' });
      return;
    }
    res.json({ success: true, message: 'Alert deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete alert' });
  }
};

import express from 'express';
import { pool } from './db';
import { authenticateToken } from './auth';

export const profileRouter = express.Router();

profileRouter.get('/me', authenticateToken, async (req: any, res) => {
    try {
        const userId = req.user.userId;
        const result = await pool.query(
            'SELECT id, username, mmr, created_at FROM users WHERE id = $1',
            [userId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Streak Tracking Service
 * Manages daily snap streaks for users
 */
import { pool } from '../db';

/**
 * Update a user's streak. Call this after every verified snap.
 * Returns the current streak day count.
 */
export async function updateStreak(userId: string): Promise<number> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const userRes = await pool.query(
        'SELECT streak_days, streak_last_date FROM users WHERE id = $1',
        [userId]
    );

    if (userRes.rows.length === 0) return 0;

    const { streak_days, streak_last_date } = userRes.rows[0];
    const lastDate = streak_last_date ? new Date(streak_last_date).toISOString().split('T')[0] : null;

    let newStreak: number;

    if (lastDate === today) {
        // Already snapped today — no change
        newStreak = streak_days;
    } else if (lastDate === getYesterday()) {
        // Consecutive day — increment
        newStreak = streak_days + 1;
    } else {
        // Streak broken — reset to 1
        newStreak = 1;
    }

    await pool.query(
        'UPDATE users SET streak_days = $1, streak_last_date = $2 WHERE id = $3',
        [newStreak, today, userId]
    );

    return newStreak;
}

function getYesterday(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
}

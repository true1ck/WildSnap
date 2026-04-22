/**
 * Snap Routes — Core write path for WildSnap
 * POST /api/snaps       — Submit a new snap
 * GET  /api/snaps/:id   — Get snap details + score
 * GET  /api/snaps/me    — Get user's snap history
 */
import express from 'express';
import { authenticateToken } from '../auth';
import { pool } from '../db';
import { identifySpecies, estimatePhotoQuality } from '../services/speciesId';
import { computeScore, computeRank } from '../services/scoring';
import { validateSnap, AntiCheatInput } from '../services/antiCheat';
import { updateStreak } from '../services/streak';

export const snapRouter = express.Router();

/**
 * POST /api/snaps — Submit a wildlife photo
 */
snapRouter.post('/', authenticateToken, async (req: any, res) => {
    try {
        const userId = req.user.userId;
        const { latitude, longitude, gps_accuracy, exif_timestamp, city, country } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'GPS coordinates required' });
        }

        // 1. Anti-cheat validation
        const antiCheatInput: AntiCheatInput = {
            hasExif: !!exif_timestamp,
            exifTimestamp: exif_timestamp ? new Date(exif_timestamp) : null,
            exifLatitude: latitude,
            exifLongitude: longitude,
            submittedLatitude: latitude,
            submittedLongitude: longitude,
            submittedAt: new Date(),
        };

        const cheatResult = validateSnap(antiCheatInput);
        if (cheatResult.status === 'rejected') {
            return res.status(422).json({
                error: 'Snap rejected by anti-cheat',
                reason: cheatResult.reason,
                checks: cheatResult.checks,
            });
        }

        // 2. Identify species (AI)
        const speciesMatch = await identifySpecies('placeholder_photo');
        if (!speciesMatch) {
            return res.status(500).json({ error: 'Species identification failed' });
        }

        // 3. Photo quality score
        const photoQuality = estimatePhotoQuality();

        // 4. Check if first-in-city / first-in-country
        let isFirstInCity = false;
        let isFirstInCountry = false;

        if (city) {
            const cityCheck = await pool.query(
                'SELECT 1 FROM snaps WHERE species_id = $1 AND city = $2 LIMIT 1',
                [speciesMatch.speciesId, city]
            );
            isFirstInCity = cityCheck.rows.length === 0;
        }

        if (country) {
            const countryCheck = await pool.query(
                'SELECT 1 FROM snaps WHERE species_id = $1 AND country = $2 LIMIT 1',
                [speciesMatch.speciesId, country]
            );
            isFirstInCountry = countryCheck.rows.length === 0;
        }

        // 5. Update streak
        const streakDays = await updateStreak(userId);

        // 6. Compute score
        const scoreBreakdown = computeScore({
            basePoints: speciesMatch.basePoints,
            photoQualityScore: photoQuality,
            isFirstInCity,
            isFirstInCountry,
            exifTimestamp: exif_timestamp ? new Date(exif_timestamp) : new Date(),
            streakDays,
        });

        // 7. Insert snap into database
        const snapResult = await pool.query(
            `INSERT INTO snaps (
                user_id, species_id, photo_url, latitude, longitude,
                gps_accuracy, exif_timestamp, photo_quality_score,
                base_score, bonus_location, bonus_time, streak_multiplier,
                total_score, is_first_in_city, is_first_in_country,
                city, country, verification_status
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
            RETURNING id, created_at`,
            [
                userId, speciesMatch.speciesId, '/photos/placeholder.jpg',
                latitude, longitude, gps_accuracy || null,
                exif_timestamp || new Date(), photoQuality,
                scoreBreakdown.baseScore, scoreBreakdown.locationBonus,
                Math.round((scoreBreakdown.timeMultiplier - 1) * scoreBreakdown.baseScore),
                scoreBreakdown.streakMultiplier,
                scoreBreakdown.totalScore, isFirstInCity, isFirstInCountry,
                city || null, country || null, cheatResult.status,
            ]
        );

        const snapId = snapResult.rows[0].id;

        // 8. Update user XP and rank
        const xpResult = await pool.query(
            'UPDATE users SET total_xp = total_xp + $1 WHERE id = $2 RETURNING total_xp',
            [scoreBreakdown.totalScore, userId]
        );
        const newRank = computeRank(xpResult.rows[0].total_xp);
        await pool.query('UPDATE users SET rank = $1 WHERE id = $2', [newRank, userId]);

        // 9. Update user_species collection (Pokédex)
        await pool.query(
            `INSERT INTO user_species (user_id, species_id, first_snap_id, best_score, snap_count)
             VALUES ($1, $2, $3, $4, 1)
             ON CONFLICT (user_id, species_id) DO UPDATE SET
                best_score = GREATEST(user_species.best_score, $4),
                snap_count = user_species.snap_count + 1`,
            [userId, speciesMatch.speciesId, snapId, scoreBreakdown.totalScore]
        );

        // 10. Insert sighting for the map
        await pool.query(
            `INSERT INTO sightings (species_id, snap_id, latitude, longitude, city, country)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [speciesMatch.speciesId, snapId, latitude, longitude, city || null, country || null]
        );

        // 11. Create feed post
        await pool.query(
            'INSERT INTO feed_posts (snap_id, user_id) VALUES ($1, $2)',
            [snapId, userId]
        );

        // Return the score reveal
        res.status(201).json({
            snap_id: snapId,
            species: {
                common_name: speciesMatch.commonName,
                scientific_name: speciesMatch.scientificName,
                rarity: speciesMatch.rarityTier,
                confidence: speciesMatch.confidence,
            },
            score: scoreBreakdown,
            verification: cheatResult.status,
            anti_cheat_checks: cheatResult.checks,
        });

    } catch (err) {
        console.error('Snap submission error:', err);
        res.status(500).json({ error: 'Failed to process snap' });
    }
});

/**
 * GET /api/snaps/:id — Get snap details
 */
snapRouter.get('/:id', authenticateToken, async (req: any, res) => {
    try {
        const result = await pool.query(
            `SELECT s.*, sp.common_name, sp.scientific_name, sp.rarity_tier, sp.iucn_status
             FROM snaps s
             JOIN species sp ON s.species_id = sp.id
             WHERE s.id = $1`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Snap not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/snaps/user/me — Get my recent snaps
 */
snapRouter.get('/user/me', authenticateToken, async (req: any, res) => {
    try {
        const result = await pool.query(
            `SELECT s.id, s.total_score, s.created_at, sp.common_name, sp.rarity_tier
             FROM snaps s
             JOIN species sp ON s.species_id = sp.id
             WHERE s.user_id = $1
             ORDER BY s.created_at DESC
             LIMIT 50`,
            [req.user.userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

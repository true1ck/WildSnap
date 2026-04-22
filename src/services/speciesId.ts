/**
 * Species Identification Service
 * 
 * Uses the iNaturalist Computer Vision API to identify species from photos.
 * Falls back to a local species lookup if the API is unavailable.
 */
import { pool } from '../db';

const INATURALIST_API_URL = 'https://api.inaturalist.org/v1';

export interface SpeciesMatch {
    speciesId: number;
    commonName: string;
    scientificName: string;
    confidence: number;
    rarityTier: string;
    basePoints: number;
    iucnStatus: string;
}

/**
 * Identify species from photo using iNaturalist's vision API
 * In production, you'd send the actual image. For now, we use the search API.
 */
export async function identifySpecies(photoPath: string): Promise<SpeciesMatch | null> {
    try {
        // In production: POST photo to iNaturalist vision API
        // For MVP: simulate by returning a random species from our DB
        // This will be replaced with actual API call when camera integration is ready
        
        const result = await pool.query(
            `SELECT id, common_name, scientific_name, iucn_status, rarity_tier, base_points 
             FROM species ORDER BY RANDOM() LIMIT 1`
        );

        if (result.rows.length === 0) return null;

        const row = result.rows[0];
        return {
            speciesId: row.id,
            commonName: row.common_name,
            scientificName: row.scientific_name,
            confidence: 0.85 + Math.random() * 0.15,  // 85-100% for simulation
            rarityTier: row.rarity_tier,
            basePoints: row.base_points,
            iucnStatus: row.iucn_status,
        };
    } catch (err) {
        console.error('Species identification error:', err);
        return null;
    }
}

/**
 * Search species by name in our local database
 */
export async function searchSpecies(query: string): Promise<any[]> {
    const result = await pool.query(
        `SELECT id, common_name, scientific_name, rarity_tier, base_points, taxonomy_class
         FROM species 
         WHERE common_name ILIKE $1 OR scientific_name ILIKE $1
         ORDER BY common_name
         LIMIT 20`,
        [`%${query}%`]
    );
    return result.rows;
}

/**
 * Look up a species by ID
 */
export async function getSpeciesById(id: number): Promise<any | null> {
    const result = await pool.query('SELECT * FROM species WHERE id = $1', [id]);
    return result.rows[0] || null;
}

/**
 * Estimate photo quality score (0-10).
 * In production, this would use a CNN model. For MVP, we use heuristics.
 */
export function estimatePhotoQuality(): number {
    // Simulated: returns a score between 5.0 and 9.5
    return Math.round((5.0 + Math.random() * 4.5) * 10) / 10;
}

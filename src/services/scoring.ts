/**
 * WildSnap Scoring Engine
 * 
 * Score = (base_rarity × photo_quality_multiplier + location_bonus) × time_multiplier × streak_multiplier
 * 
 * Rarity tiers (from IUCN + species table):
 *   common: 10-50, uncommon: 100-300, rare: 500-1200,
 *   epic: 2000-5000, legendary: 8000-20000, mythic: 50000+
 */

export interface ScoreBreakdown {
    baseScore: number;
    photoQualityMultiplier: number;
    photoQualityBonus: number;
    locationBonus: number;
    isFirstInCity: boolean;
    isFirstInCountry: boolean;
    timeMultiplier: number;
    timeLabel: string;
    streakMultiplier: number;
    streakDays: number;
    totalScore: number;
}

export interface SnapInput {
    basePoints: number;
    photoQualityScore: number;  // 0.0 to 10.0
    isFirstInCity: boolean;
    isFirstInCountry: boolean;
    exifTimestamp: Date;
    streakDays: number;
}

export function computeScore(input: SnapInput): ScoreBreakdown {
    const { basePoints, photoQualityScore, isFirstInCity, isFirstInCountry, exifTimestamp, streakDays } = input;

    // 1. Base rarity score
    const baseScore = basePoints;

    // 2. Photo quality multiplier (0-10 score mapped to 1.0x-2.0x)
    const photoQualityMultiplier = 1.0 + (photoQualityScore / 10);
    const photoQualityBonus = Math.round(baseScore * (photoQualityMultiplier - 1));

    // 3. Location bonus
    let locationBonus = 0;
    if (isFirstInCity) locationBonus += 500;
    if (isFirstInCountry) locationBonus += 2000;

    // 4. Time-of-day multiplier
    const hour = exifTimestamp.getHours();
    let timeMultiplier = 1.0;
    let timeLabel = 'Standard';

    if ((hour >= 5 && hour <= 7) || (hour >= 17 && hour <= 19)) {
        timeMultiplier = 1.3;
        timeLabel = 'Golden Hour';
    } else if (hour >= 22 || hour <= 4) {
        timeMultiplier = 1.2;
        timeLabel = 'Nocturnal';
    } else if (hour >= 6 && hour <= 8) {
        timeMultiplier = 1.1;
        timeLabel = 'Dawn';
    }

    // 5. Streak multiplier (capped at 3.0x)
    const streakMultiplier = Math.min(1.0 + (streakDays * 0.1), 3.0);

    // Final calculation
    const totalScore = Math.round(
        (baseScore * photoQualityMultiplier + locationBonus) * timeMultiplier * streakMultiplier
    );

    return {
        baseScore,
        photoQualityMultiplier,
        photoQualityBonus,
        locationBonus,
        isFirstInCity,
        isFirstInCountry,
        timeMultiplier,
        timeLabel,
        streakMultiplier,
        streakDays,
        totalScore,
    };
}

/**
 * Determine the player rank based on total XP
 */
export function computeRank(totalXp: number): string {
    if (totalXp >= 100_000) return 'apex';
    if (totalXp >= 10_000) return 'ranger';
    if (totalXp >= 1_000) return 'scout';
    return 'naturalist';
}

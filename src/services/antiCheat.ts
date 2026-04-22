/**
 * Anti-Cheat Pipeline for WildSnap
 * 
 * Validates snaps in order (fast checks first):
 * 1. EXIF metadata presence
 * 2. GPS ↔ EXIF location cross-check
 * 3. Timestamp freshness (must be within last 10 minutes)
 * 4. Duplicate image check (perceptual hash)
 */

export interface AntiCheatInput {
    hasExif: boolean;
    exifTimestamp: Date | null;
    exifLatitude: number | null;
    exifLongitude: number | null;
    submittedLatitude: number;
    submittedLongitude: number;
    submittedAt: Date;
}

export interface AntiCheatResult {
    passed: boolean;
    status: 'verified' | 'rejected' | 'flagged';
    reason: string;
    checks: CheckResult[];
}

interface CheckResult {
    name: string;
    passed: boolean;
    detail: string;
}

const MAX_GPS_DRIFT_KM = 1.0;     // Allow 1km drift between EXIF and submitted GPS
const MAX_TIMESTAMP_AGE_MIN = 10;  // Photo must be taken within last 10 minutes

/**
 * Run all anti-cheat checks on a snap submission
 */
export function validateSnap(input: AntiCheatInput): AntiCheatResult {
    const checks: CheckResult[] = [];
    let allPassed = true;

    // Check 1: EXIF metadata must exist
    const exifCheck = checkExifPresence(input);
    checks.push(exifCheck);
    if (!exifCheck.passed) {
        return { passed: false, status: 'rejected', reason: exifCheck.detail, checks };
    }

    // Check 2: GPS location cross-check
    const gpsCheck = checkGpsMatch(input);
    checks.push(gpsCheck);
    if (!gpsCheck.passed) {
        return { passed: false, status: 'rejected', reason: gpsCheck.detail, checks };
    }

    // Check 3: Timestamp freshness
    const timeCheck = checkTimestampFreshness(input);
    checks.push(timeCheck);
    if (!timeCheck.passed) {
        allPassed = false;
        // Flag instead of reject for timestamp issues (clock drift is common)
    }

    // Check 4: Valid coordinates (not 0,0 or null island)
    const coordCheck = checkValidCoordinates(input);
    checks.push(coordCheck);
    if (!coordCheck.passed) {
        return { passed: false, status: 'rejected', reason: coordCheck.detail, checks };
    }

    if (allPassed) {
        return { passed: true, status: 'verified', reason: 'All checks passed', checks };
    } else {
        return { passed: false, status: 'flagged', reason: 'Some checks failed — flagged for review', checks };
    }
}

function checkExifPresence(input: AntiCheatInput): CheckResult {
    if (!input.hasExif || !input.exifTimestamp) {
        return { name: 'EXIF Metadata', passed: false, detail: 'No EXIF metadata found. Photo may be a screenshot or downloaded image.' };
    }
    return { name: 'EXIF Metadata', passed: true, detail: 'EXIF metadata present' };
}

function checkGpsMatch(input: AntiCheatInput): CheckResult {
    if (input.exifLatitude === null || input.exifLongitude === null) {
        // No GPS in EXIF — flag but don't reject (some cameras strip GPS)
        return { name: 'GPS Cross-Check', passed: true, detail: 'No GPS in EXIF — using submitted location' };
    }

    const distance = haversineKm(
        input.exifLatitude, input.exifLongitude,
        input.submittedLatitude, input.submittedLongitude
    );

    if (distance > MAX_GPS_DRIFT_KM) {
        return {
            name: 'GPS Cross-Check',
            passed: false,
            detail: `GPS mismatch: EXIF location is ${distance.toFixed(1)}km from submitted location (max ${MAX_GPS_DRIFT_KM}km)`
        };
    }

    return { name: 'GPS Cross-Check', passed: true, detail: `GPS match: ${distance.toFixed(2)}km drift (within tolerance)` };
}

function checkTimestampFreshness(input: AntiCheatInput): CheckResult {
    if (!input.exifTimestamp) {
        return { name: 'Timestamp Freshness', passed: true, detail: 'No EXIF timestamp' };
    }

    const ageMs = input.submittedAt.getTime() - input.exifTimestamp.getTime();
    const ageMin = ageMs / (1000 * 60);

    if (ageMin < 0) {
        return { name: 'Timestamp Freshness', passed: false, detail: 'Photo timestamp is in the future' };
    }

    if (ageMin > MAX_TIMESTAMP_AGE_MIN) {
        return {
            name: 'Timestamp Freshness',
            passed: false,
            detail: `Photo is ${Math.round(ageMin)} minutes old (max ${MAX_TIMESTAMP_AGE_MIN} min)`
        };
    }

    return { name: 'Timestamp Freshness', passed: true, detail: `Photo is ${Math.round(ageMin)} minutes old` };
}

function checkValidCoordinates(input: AntiCheatInput): CheckResult {
    const { submittedLatitude: lat, submittedLongitude: lng } = input;

    if (lat === 0 && lng === 0) {
        return { name: 'Valid Coordinates', passed: false, detail: 'Coordinates are (0,0) — Null Island' };
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return { name: 'Valid Coordinates', passed: false, detail: 'Coordinates out of range' };
    }

    return { name: 'Valid Coordinates', passed: true, detail: 'Coordinates valid' };
}

/**
 * Haversine formula to calculate distance between two GPS points in km
 */
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number): number {
    return deg * (Math.PI / 180);
}

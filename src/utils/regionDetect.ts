import type { RemoteRegion } from '../types';

export interface DetectedRegion {
  /** Human label such as "Asia / Pacific". */
  label: string;
  /** Job regions that count as "my region" for highlighting. */
  matches: RemoteRegion[];
}

/**
 * Guesses the visitor's broad region from the browser time zone.
 * No permission, login or network request is needed. Returns null when the
 * time zone is missing or unknown.
 */
export function detectRegionFromTimeZone(timeZone?: string): DetectedRegion | null {
  let tz = timeZone;
  if (!tz) {
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return null;
    }
  }
  if (!tz) return null;

  const usZones = /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|Juneau)|US\/|Pacific\/Honolulu)/;
  if (usZones.test(tz)) {
    return { label: 'United States', matches: ['US Only', 'Americas'] };
  }
  if (tz.startsWith('America/') || tz.startsWith('Atlantic/Bermuda')) {
    return { label: 'the Americas', matches: ['Americas'] };
  }
  if (tz.startsWith('Europe/') || tz.startsWith('Africa/') || tz.startsWith('Atlantic/')) {
    return { label: 'Europe / EMEA', matches: ['Europe / EMEA'] };
  }
  if (tz.startsWith('Asia/') || tz.startsWith('Australia/') || tz.startsWith('Pacific/') || tz.startsWith('Indian/')) {
    return { label: 'Asia / Pacific', matches: ['APAC'] };
  }
  return null;
}

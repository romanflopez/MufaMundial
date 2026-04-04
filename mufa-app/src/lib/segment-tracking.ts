// src/lib/segment-tracking.ts

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Initialize Segment analytics (called once in layout/app init).
 * Segment script should be in layout.tsx <head>.
 */
export function initSegment() {
  if (typeof window !== "undefined" && (window as any).analytics) {
    // Segment analytics ready
  }
}

/**
 * Hash name for privacy (only 4 chars).
 */
function hashName(name: string): string {
  return name.substring(0, 4).toUpperCase();
}

/**
 * Track: User started a mufa scan.
 */
export function trackMufaScanStarted(name: string) {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("mufascan_started", {
      name_hash: hashName(name),
    });
  }
}

/**
 * Track: Result card was viewed.
 */
export function trackMufaResultViewed(
  score: number,
  category: string
) {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("mufascan_result_viewed", {
      score,
      category,
    });
  }
}

/**
 * Track: Card was downloaded.
 */
export function trackCardDownloaded(format: "9:16" | "1:1") {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("card_downloaded", {
      format,
    });
  }
}

/**
 * Track: Share button clicked.
 */
export function trackShareClicked(platform: "whatsapp" | "instagram" | "twitter") {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("share_clicked", {
      platform,
    });
  }
}

/**
 * Track: User clicks "scan another name".
 */
export function trackAnotherScanClicked() {
  if (typeof window !== "undefined" && (window as any).analytics) {
    (window as any).analytics.track("another_scan_clicked", {});
  }
}

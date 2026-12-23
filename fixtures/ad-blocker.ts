import type { Page } from '@playwright/test';

/**
 * Third-party ad, tracker and consent hosts used on automationexercise.com.
 * Their iframes, vignettes and consent dialogs can intercept clicks, so they are
 * aborted. Requests to the application itself are never blocked.
 */
export const BLOCKED_HOST_PATTERNS: RegExp[] = [
  /(^|\.)googlesyndication\.com$/,
  /(^|\.)doubleclick\.net$/,
  /(^|\.)googleadservices\.com$/,
  /(^|\.)adservice\.google\.[a-z.]+$/,
  /(^|\.)google-analytics\.com$/,
  /(^|\.)googletagmanager\.com$/,
  /(^|\.)googletagservices\.com$/,
  /(^|\.)fundingchoicesmessages\.google\.com$/,
  /(^|\.)adtrafficquality\.google$/,
];

export function isBlockedHost(url: string): boolean {
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  return BLOCKED_HOST_PATTERNS.some((pattern) => pattern.test(host));
}

export async function blockAds(page: Page): Promise<void> {
  await page.route(
    (url) => isBlockedHost(url.toString()),
    (route) => route.abort(),
  );
}

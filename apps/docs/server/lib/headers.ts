/**
 * The security headers every response from the site carries, set for every
 * route by `routeRules` in nuxt.config.ts.
 */
export const SECURITY_HEADERS = {
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"X-Frame-Options": "DENY",
	"Strict-Transport-Security": "max-age=31536000; includeSubDomains",
	"Cross-Origin-Opener-Policy": "same-origin",
};

/**
 * The block of Cloudflare's `_headers` file that keeps next.inkline.io, where
 * the site is until it replaces the old one on inkline.io, out of search. It
 * names the host, so it never applies to inkline.io and can stay after launch.
 */
export const NEXT_HOST_HEADERS = `https://next.inkline.io/*
  X-Robots-Tag: noindex`;

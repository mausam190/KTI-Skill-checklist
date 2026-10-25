/** AJAX CSRF defense: strict Origin, non-simple header, and Fetch Metadata.
 * Keep these APIs same-origin: never enable permissive credentialed CORS.
 * The header is intentionally public; it forces cross-origin browser preflight.
 */
export const JSON_REQUEST_HEADERS = {
  "Content-Type": "application/json",
  "X-KTI-Request": "same-origin",
};

export function isTrustedMutation(request: Request, configuredOrigin: string): boolean {
  const site = request.headers.get("sec-fetch-site");
  return request.headers.get("origin") === new URL(configuredOrigin).origin
    && request.headers.get("x-kti-request") === "same-origin"
    && (site === null || site === "same-origin");
}

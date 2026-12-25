// Minimal Worker in front of the static assets. It only runs for /assets/* (see
// assets.run_worker_first in wrangler.jsonc); every other request is served by the asset
// layer directly, including the single-page-application fallback to index.html.
//
// Why it exists: with not_found_handling "single-page-application", a request for a hashed
// file that no longer exists (e.g. a chunk from a previous deploy) is answered with
// index.html and a 200. Combined with the year-long immutable cache rule for /assets/*,
// that HTML would be cached as if it were the script or stylesheet. Here a missing asset
// is a real 404 that is never cached, and only real assets get the immutable policy.

const IMMUTABLE = 'public, max-age=31536000, immutable'

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request)

    // Conditional revalidation of a real asset: nothing to rewrite.
    if (response.status === 304) return response

    const contentType = response.headers.get('content-type') ?? ''
    if (!response.ok || contentType.includes('text/html')) {
      return new Response('Not found', {
        status: 404,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
        },
      })
    }

    const headers = new Headers(response.headers)
    headers.set('cache-control', IMMUTABLE)
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  },
}

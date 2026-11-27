/**
 * "use cache" data cache: Next.js's default in-memory handler, plus the tag
 * list shared between processes (see shared-tags.cjs). Next.js calls
 * refreshTags() before the first cached read of each request.
 */
const { createDefaultCacheHandler } = require("next/dist/server/lib/cache-handlers/default");
const { pullTags, pushTags } = require("./shared-tags.cjs");

// Same size as Next.js's built-in default handler (50 MB).
const inner = createDefaultCacheHandler(50 * 1024 * 1024);

module.exports = {
  get: (...args) => inner.get(...args),
  set: (...args) => inner.set(...args),
  getExpiration: (...args) => inner.getExpiration(...args),
  async refreshTags() {
    pullTags();
  },
  async updateTags(tags, durations) {
    await inner.updateTags(tags, durations);
    pushTags(tags);
  },
};

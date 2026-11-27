/**
 * Page cache (prerendered and regenerated pages): Next.js's own file-system
 * cache, plus the tag list shared between processes (see shared-tags.cjs), so
 * one call to /api/revalidate refreshes the pages served by every process.
 */
const FileSystemCache = require("next/dist/server/lib/incremental-cache/file-system-cache").default;
const { useServerDistDir, pullTags, pushTags } = require("./shared-tags.cjs");

module.exports = class SharedTagsCache extends FileSystemCache {
  constructor(ctx) {
    super(ctx);
    useServerDistDir(ctx.serverDistDir);
  }

  async get(...args) {
    pullTags();
    return super.get(...args);
  }

  async revalidateTag(tags, durations) {
    await super.revalidateTag(tags, durations);
    pushTags(typeof tags === "string" ? [tags] : tags);
  }
};

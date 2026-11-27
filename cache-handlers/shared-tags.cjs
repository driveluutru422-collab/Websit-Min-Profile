/**
 * Shares cache invalidations ("tag X changed at time T") between every Node.js
 * process that serves the site.
 *
 * Why: Hostinger runs several Node.js processes for one website and stops idle
 * ones after a few minutes. Next.js keeps the list of invalidated tags in the
 * memory of each process, so the Sanity webhook (/api/revalidate) only reached
 * the process that happened to receive it; the others kept serving old pages
 * until the cache lifetime ran out.
 *
 * How: a process that revalidates a tag also writes it to one small JSON file
 * on the shared disk, and every process copies that file into Next.js's tag
 * list before it reads from a cache. The page cache (cache-handler.cjs) and the
 * "use cache" data cache (use-cache-handler.cjs) both check that same list.
 *
 * This uses a Next.js internal (the process-wide tag manifest). Next.js is
 * pinned to an exact version in package.json; re-test this after upgrading.
 */
const fs = require("node:fs");
const path = require("node:path");
const { tagsManifest } = require("next/dist/server/lib/incremental-cache/tags-manifest.external");

const FILE_NAME = "shared-tags.json";
let file = path.join(process.cwd(), ".next", "cache", FILE_NAME);

console.info(`[shared-tags] pid ${process.pid} loaded, cwd ${process.cwd()}`);

/** The page cache is told where the build folder is; use it once known. */
function useServerDistDir(serverDistDir) {
  if (!serverDistDir) return;
  const next = path.join(serverDistDir, "..", "cache", FILE_NAME);
  if (next !== file) console.info(`[shared-tags] pid ${process.pid} file ${next}`);
  file = next;
}

function readShared() {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") console.warn("[shared-tags] could not read", file, error.message);
    return {};
  }
}

/** Copies invalidations made by other processes into this process's tag list. */
function pullTags() {
  for (const [tag, shared] of Object.entries(readShared())) {
    const local = tagsManifest.get(tag) ?? {};
    let merged;
    for (const key of ["stale", "expired"]) {
      if (typeof shared[key] === "number" && !(local[key] >= shared[key])) {
        merged ??= { ...local };
        merged[key] = shared[key];
      }
    }
    if (merged) {
      tagsManifest.set(tag, merged);
      console.info(`[shared-tags] pid ${process.pid} picked up "${tag}" from another process`);
    }
  }
}

/** Publishes this process's invalidation of `tags` to the other processes. */
function pushTags(tags) {
  try {
    const data = readShared();
    for (const tag of tags) {
      const local = tagsManifest.get(tag);
      if (!local) continue;
      const shared = data[tag] ?? {};
      data[tag] = {
        stale: Math.max(shared.stale ?? 0, local.stale ?? 0) || undefined,
        expired: Math.max(shared.expired ?? 0, local.expired ?? 0) || undefined,
      };
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data));
    try {
      fs.renameSync(tmp, file); // atomic, so readers never see a half-written file
    } catch {
      // Windows refuses to replace a file another process has open.
      fs.writeFileSync(file, JSON.stringify(data));
      fs.rmSync(tmp, { force: true });
    }
    console.info(`[shared-tags] pid ${process.pid} wrote ${tags.join(", ")} to ${file}`);
  } catch (error) {
    console.warn("[shared-tags] could not write", file, error.message);
  }
}

module.exports = { useServerDistDir, pullTags, pushTags };

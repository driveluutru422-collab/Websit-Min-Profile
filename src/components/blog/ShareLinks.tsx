"use client";

import { Check, FacebookLogo, LinkSimple, LinkedinLogo, XLogo } from "@phosphor-icons/react/ssr";
import { useState } from "react";

const circle =
  "grid size-11 place-items-center rounded-full border border-line-strong text-mute transition-colors duration-200 hover:border-paper hover:text-paper";

/** Share buttons: plain share-intent links (no third-party scripts) plus copy-link. */
export function ShareLinks({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: { share: string; copyLink: string; copied: string };
}) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const targets = [
    { name: "Facebook", Icon: FacebookLogo, href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "X", Icon: XLogo, href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { name: "LinkedIn", Icon: LinkedinLogo, href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];

  const copy = async () => {
    try {
      // the address actually in the browser — right on staging and production alike
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(labels.copyLink, window.location.href);
    }
  };

  return (
    <div>
      <p className="label-mono text-mute">{labels.share}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {targets.map(({ name, Icon, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${labels.share}: ${name}`} className={circle}>
              <Icon size={18} aria-hidden />
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copy} aria-label={labels.copyLink} className={circle}>
            {copied ? <Check size={18} aria-hidden className="text-ok" /> : <LinkSimple size={18} aria-hidden />}
          </button>
        </li>
      </ul>
      <p role="status" className="mt-2 min-h-5 text-sm text-ok">
        {copied ? labels.copied : ""}
      </p>
    </div>
  );
}

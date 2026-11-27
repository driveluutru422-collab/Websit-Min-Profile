"use client";

import { useEffect, useState } from "react";
import { ZaloButton } from "../ui";

/**
 * Phones only: once the purchase panel's own button has scrolled away, a slim
 * bar with the price and the Zalo button stays at the bottom of the screen.
 */
export function MobileBuyBar({
  targetId,
  title,
  price,
  href,
  label,
}: {
  targetId: string;
  title: string;
  price: string;
  href: string;
  label: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) =>
      setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  if (!href) return null;
  return (
    <div
      inert={!show}
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/90 backdrop-blur-md transition-transform duration-500 ease-(--ease-cine) lg:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="container-cine flex items-center justify-between gap-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-mute">{title}</p>
          <p className="font-semibold tabular-nums">{price}</p>
        </div>
        <ZaloButton href={href} label={label} size="sm" className="shrink-0" />
      </div>
    </div>
  );
}

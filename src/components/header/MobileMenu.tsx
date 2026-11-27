"use client";

import Link from "next/link";
import { List, X } from "@phosphor-icons/react/ssr";
import { useRef, useState, type ReactNode } from "react";
import type { NavItem } from "./NavLinks";

export function MobileMenu({
  items,
  openLabel,
  closeLabel,
  footer,
}: {
  items: NavItem[];
  openLabel: string;
  closeLabel: string;
  footer?: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
  };
  const hide = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={openLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="grid size-11 place-items-center rounded-full text-paper transition-colors hover:bg-paper/10 lg:hidden"
      >
        <List size={24} aria-hidden />
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => {
          document.documentElement.style.overflow = "";
          setOpen(false);
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none border-0 bg-ink p-0 text-paper"
      >
        <div className="container-cine flex h-full flex-col pb-8">
          <div className="flex h-16 items-center justify-end md:h-20">
            <button
              type="button"
              onClick={hide}
              aria-label={closeLabel}
              className="grid size-11 place-items-center rounded-full transition-colors hover:bg-paper/10"
            >
              <X size={24} aria-hidden />
            </button>
          </div>
          <nav className="flex flex-1 flex-col justify-center">
            {/* key remounts the list so the stagger replays on every open;
                each line rises from behind its own mask, like a credit roll */}
            <ol key={open ? "open" : "closed"} className="space-y-2">
              {items.map((item, i) => (
                <li key={item.href} className="overflow-hidden">
                  <Link
                    href={item.href}
                    onClick={hide}
                    className="rise group flex items-baseline gap-4 py-2 focus-visible:outline-offset-[-2px]"
                    style={{ animationDelay: open ? `${60 + i * 60}ms` : undefined }}
                  >
                    <span className="label-mono text-mute">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-serif text-5xl italic transition-colors group-hover:text-gold sm:text-6xl">
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          {footer}
        </div>
      </dialog>
    </>
  );
}

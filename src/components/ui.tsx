import Link from "next/link";
import { ArrowUpRight, ChatCircleDots } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 px-6 text-sm font-medium tracking-wide transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export const buttonClass = {
  primary: `${base} bg-gold text-ink hover:bg-gold-soft`,
  secondary: `${base} border border-line-strong text-paper hover:border-paper hover:bg-paper hover:text-ink`,
  ghost: `${base} px-0 text-paper underline-offset-8 hover:text-gold hover:underline`,
};

export function SectionHeader({
  index,
  label,
  action,
  as: Tag = "h2",
}: {
  index: string;
  label: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
      <Tag className="label-mono text-mute">
        <span className="text-gold">{index}</span>
        <span aria-hidden> — </span>
        {label}
      </Tag>
      {action}
    </div>
  );
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-2 label-mono text-paper transition-colors hover:text-gold"
    >
      {children}
      <ArrowUpRight
        size={14}
        aria-hidden
        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export function ZaloButton({
  href,
  label,
  className = "",
  size = "md",
  variant = "primary",
}: {
  href: string;
  label: string;
  className?: string;
  size?: "sm" | "md";
  variant?: "primary" | "secondary";
}) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${buttonClass[variant]} ${size === "sm" ? "min-h-11 px-4" : ""} ${className}`}
    >
      <ChatCircleDots size={18} weight="fill" aria-hidden />
      {label}
    </a>
  );
}

/** Large page title block used at the top of inner pages. */
export function PageIntro({ index, label, title, intro }: { index: string; label: string; title: string; intro?: string }) {
  return (
    <header className="container-cine pt-24 md:pt-44">
      <p className="label-mono text-mute">
        <span className="text-gold">{index}</span> — {label}
      </p>
      <h1 className="focus-in mt-4 font-serif text-[clamp(3rem,9vw,8.5rem)] italic leading-[0.95] tracking-tight md:mt-6">
        {title}
      </h1>
      {intro && <p className="mt-5 max-w-2xl text-mute md:mt-8 md:text-xl">{intro}</p>}
    </header>
  );
}

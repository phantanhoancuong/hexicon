import Link from "next/link";

export default function MenuFooter() {
  return (
    <footer className="flex shrink-0 justify-center gap-4 text-xs text-muted-foreground sm:absolute sm:inset-x-0 sm:bottom-3">
      <Link
        href="/about"
        className="hit-area underline underline-offset-2 hover:text-foreground"
      >
        About
      </Link>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/ui";
import { help } from "@/icons";

import { useMounted } from "@/client/ui/useMounted";

import { useHelpSeen } from "@/client/tutorial/tutorialProgress";

export default function HelpLink() {
  const pathname = usePathname();
  const mounted = useMounted();
  const [helpSeen] = useHelpSeen();

  if (pathname.startsWith("/play/")) return null;

  return (
    <Link
      href="/how-to-play"
      aria-label="How to play"
      className="relative flex size-[44px] items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground sm:size-8 lg:size-9"
    >
      <Icon src={help} className="size-7 sm:size-8 lg:size-9" />
      {mounted && !helpSeen && (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-accent ring-2 ring-background max-sm:top-2 max-sm:right-2"
        />
      )}
    </Link>
  );
}

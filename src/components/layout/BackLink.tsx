"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useRoomExit } from "@/components/layout/RoomExitProvider";
import { Icon } from "@/components/ui";
import { chevronLeft } from "@/icons";

const BACK_CLASS =
  "-ml-1 inline-flex h-8 touch-target cursor-pointer items-center gap-1 rounded-md pr-2 pl-1 text-sm text-muted-foreground hover:text-foreground";

/** Header button linking back to the menu. Hidden on the menu. */
export default function BackLink() {
  const pathname = usePathname();
  const exit = useRoomExit();
  if (pathname === "/") return null;

  if (exit !== null)
    return (
      <button type="button" onClick={exit.leave} className={BACK_CLASS}>
        <Icon src={chevronLeft} className="size-5" />
        Leave room
      </button>
    );

  return (
    <Link href="/" className={BACK_CLASS}>
      <Icon src={chevronLeft} className="size-5" />
      Menu
    </Link>
  );
}

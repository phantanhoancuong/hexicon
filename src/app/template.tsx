import type { ReactNode } from "react";

/** Fades each page in when navigating between pages. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 w-full animate-[page-in_0.25s_ease-out] justify-center motion-reduce:[animation-duration:0s]">
      {children}
    </div>
  );
}

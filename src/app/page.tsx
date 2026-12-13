import { MenuFooter, MenuPanel } from "@/components/menu";

/** Home page, with the game menu. */
export default function Home() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-start sm:justify-center sm:pb-12">
      <nav className="flex min-h-0 w-full max-w-sm flex-col max-sm:flex-1">
        <MenuPanel />
      </nav>
      <MenuFooter />
    </div>
  );
}

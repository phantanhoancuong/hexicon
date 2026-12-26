import "@/app/globals.css";

import type { Metadata } from "next";

import { Inter, JetBrains_Mono } from "next/font/google";

import {
  AccessibilityPreferences,
  AutoFlipButton,
  BackgroundMusic,
  BackLink,
  DictionaryPreload,
  HelpLink,
  HomeTitle,
  RoomExitProvider,
  SettingsButton,
} from "@/components/layout";

import { ThemeProvider } from "next-themes";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hexicon",
  description: "A hex word game based on capturing tiles by forming words.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col select-none">
        <ThemeProvider storageKey="hexicon:theme">
          <script
            dangerouslySetInnerHTML={{
              __html: `try{var d=document.documentElement,s=localStorage;if(s.getItem("hexicon:colorBlind")==="true")d.dataset.palette="color-blind";var m=JSON.parse(s.getItem("hexicon:reduceMotion"));if(m==="on"||m==="off")d.dataset.reduceMotion=m;var t=JSON.parse(s.getItem("hexicon:textSize"));if(t==="large"||t==="larger")d.dataset.textSize=t}catch(e){}`,
            }}
          />
          <AccessibilityPreferences />
          <BackgroundMusic />
          <DictionaryPreload />
          <RoomExitProvider>
            <div className="flex h-dvh flex-col overflow-hidden bg-background font-mono text-foreground">
              <header className="mx-auto flex h-16 w-full max-w-384 shrink-0 items-center px-5 sm:h-26 sm:px-8 lg:h-28 lg:px-16">
                <BackLink />
                <HomeTitle />
                <div className="ml-auto flex items-center sm:gap-2">
                  <AutoFlipButton />
                  <HelpLink />
                  <SettingsButton />
                </div>
              </header>

              <main className="mx-auto flex min-h-0 w-full max-w-384 flex-1 justify-center px-5 pb-2 sm:px-8 sm:pb-4 lg:px-16">
                {children}
              </main>
            </div>
          </RoomExitProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

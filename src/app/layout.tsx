import type { Metadata, Viewport } from "next";
import "@fontsource/andika/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/fragment-mono/400.css";
import "./globals.css";
import { AppStoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Agrohelp — Ghana Farm Advisor",
  description: "Find out what to grow or raise on your land, in simple words.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2E6B3F",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/*
          Text fonts are self-hosted (see imports above). Icons come from Google's
          Material Symbols, subset to only the icons below to keep the download small.
          If you use a new icon, add its name here (alphabetical order).
        */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=agriculture,arrow_back,arrow_forward,call,chat,check_box,check_box_outline_blank,check_circle,chevron_right,delete,description,eco,edit,forum,grain,graphic_eq,grass,info,local_fire_department,mic,nature,pets,potted_plant,psychiatry,radio_button_unchecked,refresh,science,send,soup_kitchen,spa,storefront,support_agent,volume_up,warning&display=block"
        />
      </head>
      <body>
        <AppStoreProvider>
          <div className="min-h-dvh w-full max-w-md mx-auto">{children}</div>
        </AppStoreProvider>
      </body>
    </html>
  );
}

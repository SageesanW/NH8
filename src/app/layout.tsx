import type { Metadata } from "next";
import "@fontsource/archivo-black/latin-400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NH8LABS — Technology Without Limits",
  description: "Custom software, intelligent automation, web and mobile applications, and cloud platforms from NH8LABS.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

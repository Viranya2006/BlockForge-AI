import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlockForge AI — AI Voxel World Generator",
  description:
    "Transform text prompts into cinematic Minecraft-style voxel builds with AI. Watch thousands of blocks assemble in real-time 3D.",
  keywords: ["Minecraft", "AI", "voxel", "world generator", "3D", "blocks"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0a12" />
      </head>
      <body>{children}</body>
    </html>
  );
}

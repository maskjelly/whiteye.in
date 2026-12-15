import type { Metadata } from "next";

const title = "rushort · service analytics";
const description =
  "Live traffic charts, response counters, host resources, and a URL-shortening playground for rushort. Demo traffic includes synthetic benchmarks.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/telemetry" },
  openGraph: { title, description, url: "/telemetry", type: "website", siteName: "Aaryan Singh" },
  twitter: { title, description, card: "summary_large_image", creator: "@aaryantwt" },
};

export default function TelemetryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

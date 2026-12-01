import type { Metadata } from "next";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Vidyora with a demo admin, teacher, parent or student account and explore the full school ERP: marks, attendance, homework, AI recommendations and weekly reports.",
  alternates: { canonical: "/login" },
  openGraph: {
    title: `Sign in · ${siteName}`,
    description:
      "Explore the Vidyora school ERP demo — admin, teacher, parent and student dashboards with AI recommendations, quizzes and weekly reports.",
    url: "/login",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${siteName} — Continuous student support, powered by data`,
      },
    ],
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

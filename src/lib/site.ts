export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.URL ??
  "https://edupulsetest.netlify.app"
).replace(/\/$/, "");

export const siteName = "Vidyora";

export const siteTagline = "Continuous student support, powered by data";

export const siteDescription =
  "Vidyora brings marks, attendance, homework and school activity into one student progress database, then turns it into AI insights, recommendations and weekly reports for teachers, parents and students.";

export const siteKeywords = [
  "school ERP",
  "student progress tracking",
  "AI recommendations for students",
  "CBSE school management software",
  "attendance and marks software",
  "weekly parent reports",
  "school analytics India",
  "AI quiz generator for schools",
  "student risk detection",
  "Vidyora",
];

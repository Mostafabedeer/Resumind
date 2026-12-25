import type { MetaDescriptor } from "react-router";

const siteName = "Resumind";

type SeoOptions = {
  title: string;
  description: string;
  noIndex?: boolean;
};

export function createSeoMeta({
  title,
  description,
  noIndex = false,
}: SeoOptions): MetaDescriptor[] {
  const meta: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    { name: "application-name", content: siteName },
    { name: "theme-color", content: "#f3f6fc" },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: siteName },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: siteName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description,
      },
    },
  ];

  if (noIndex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }

  return meta;
}
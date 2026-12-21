import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlugCached } from "@/lib/db-cache";
import { getAllProjects } from "@/db";
import { getStorage } from "@/lib/storage";
import { isExactProjectCreator, type CurrentUser } from "@/lib/auth";
import { createAppealMailtoUrl } from "@/lib/moderation/types";
import { verifyProjectAccessToken } from "@/lib/services/guest-upload";
import { getSiteUrl } from "@/lib/site-url";
import { getProjectSeoProfile } from "@/data/projects-seo/manifest";
import { ProjectSeoSection } from "@/components/project-seo-section";
import { toPublicProjectCard, toPublicRunnerProject } from "@/lib/public-project";
import RunnerClient from "./runner-client";
import { ProjectGate } from "./project-gate";
import { DEFAULT_SOCIAL_IMAGE } from "@/lib/seo/social-images";

interface ProjectPageProps {
  params: Promise<{
    slug: string;
  }>;
}

interface RenderProjectPageOptions {
  slug: string;
  token?: string;
  currentUser: CurrentUser | null;
}

const APPLICATION_CATEGORIES: Record<string, string> = {
  tools: "DeveloperApplication",
  ai: "UtilitiesApplication",
  games: "GameApplication",
  creative: "MultimediaApplication",
  animations: "MultimediaApplication",
  visualization: "UtilitiesApplication",
  prototypes: "DesignApplication",
  others: "UtilitiesApplication",
};

const ORGANIZATION_AUTHOR_PATTERN = /\b(?:Initiative|Labs?|Teams?|Community|Studios?|Projects?|Foundation|Pagepod)\b/i;
const GITHUB_TOPICS_URL_PATTERN = /^https?:\/\/(?:www\.)?github\.com\/topics(?:[/?#]|$)/i;

export async function generateProjectMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlugCached(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      description: "The requested project could not be found on Pagepod.",
      robots: { index: false, follow: false },
    };
  }

  // If private, unlisted, guest transient, or not yet approved, disallow search engine indexing
  if (
    project.visibility === "private" ||
    project.visibility === "unlisted" ||
    project.isGuestTransient ||
    project.reviewStatus === "rejected" ||
    project.reviewStatus === "pending"
  ) {
    return {
      title:
        project.reviewStatus === "rejected"
          ? "Project Removed"
          : project.reviewStatus === "pending"
          ? "Project Under Review"
          : project.isGuestTransient
          ? `${project.title || slug} (Guest Preview)`
          : project.visibility === "unlisted"
          ? "Unlisted Project"
          : "Private Project",
      description: "Content is not publicly indexed on Pagepod.",
      robots: { index: false, follow: false },
    };
  }

  const profile = getProjectSeoProfile(slug, project);
  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/p/${slug}`;
  const fullMetaTitle = `${profile.headline} | Pagepod`;
  const metaDesc = profile.summary.slice(0, 160);
  const socialImageUrl = project.screenshotUrl || DEFAULT_SOCIAL_IMAGE.url;

  return {
    title: profile.headline, // Root layout template will append " | Pagepod"
    description: metaDesc,
    keywords: [
      profile.targetKeyword,
      ...profile.secondaryKeywords,
      project.category || "tool",
      "HTML web app",
      "HTML runner",
      "Pagepod",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullMetaTitle,
      description: metaDesc,
      url: canonicalUrl,
      type: "article",
      images: [{ url: socialImageUrl, alt: profile.headline }],
    },
    twitter: {
      card: "summary_large_image",
      images: [socialImageUrl],
      title: fullMetaTitle,
      description: metaDesc,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

async function fetchRelatedProjects(slug: string, category?: string | null, language?: string) {
  try {
    const allPublic = await getAllProjects({ category: category || undefined, language });
    let related = allPublic
      .filter((p) => p.slug !== slug && p.visibility === "public")
      .slice(0, 4);

    if (related.length < 3) {
      const moreProjects = await getAllProjects({ category: category || undefined });
      const extra = moreProjects
        .filter((p) => p.slug !== slug && p.visibility === "public" && !related.some((r) => r.slug === p.slug))
        .slice(0, 4 - related.length);
      related = [...related, ...extra];
    }
    return related;
  } catch {
    return [];
  }
}

export async function renderProjectPage({ slug, token, currentUser }: RenderProjectPageOptions) {
  const project = await getProjectBySlugCached(slug);

  if (!project) {
    notFound();
  }

  // Strict Ownership: Platform admins DO NOT have permission to decrypt or peek at another user's private/encrypted project.
  // Only the exact user who created the project is granted owner rights!
  const isExactCreator = isExactProjectCreator(currentUser, project);
  const isTokenValid = verifyProjectAccessToken(project, token, isExactCreator);

  let sourceCode = "";
  const storage = getStorage();

  if (project.reviewStatus === "rejected") {
    return <ProjectGate kind="removed" summary={project.moderationSummary} appealUrl={createAppealMailtoUrl(project)} />;
  }

  if (project.reviewStatus === "pending" && !isExactCreator) {
    return <ProjectGate kind="pending" />;
  }

  if (project.visibility === "private" && !isExactCreator) {
    return <ProjectGate kind="private" slug={project.slug} />;
  }

  if (project.visibility === "unlisted" && !isTokenValid) {
    return <ProjectGate kind="unlisted" slug={project.slug} rejectedToken={token?.trim() || undefined} />;
  }

  if (project.assetType === "single_html") {
    try {
      const file = await storage.getFile(`${project.storagePrefix}/${project.entryPath}`);
      if (file) {
        sourceCode = file.data.toString("utf-8");
      }
    } catch {
      sourceCode = "";
    }
  }

  const siteUrl = getSiteUrl();
  const profile = getProjectSeoProfile(slug, project);
  const isPublicAndApproved =
    project.visibility === "public" && project.reviewStatus === "approved";
  const applicationCategory = APPLICATION_CATEGORIES[project.category || ""] || "UtilitiesApplication";
  const authorUrl = profile.author?.url && !GITHUB_TOPICS_URL_PATTERN.test(profile.author.url)
    ? profile.author.url
    : undefined;

  const jsonLd = isPublicAndApproved
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareApplication",
            "@id": `${siteUrl}/p/${slug}#software`,
            name: profile.headline,
            headline: profile.headline,
            description: profile.summary,
            applicationCategory,
            operatingSystem: "All",
            url: `${siteUrl}/p/${slug}`,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            author: profile.author
              ? {
                  "@type": ORGANIZATION_AUTHOR_PATTERN.test(profile.author.name) ? "Organization" : "Person",
                  name: profile.author.name,
                  url: authorUrl,
                }
              : {
                  "@type": "Organization",
                  name: "Pagepod Community",
                  url: siteUrl,
                },
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${siteUrl}/p/${slug}#breadcrumb`,
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: profile.language === "zh" ? "首页" : "Home",
                item: siteUrl,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: profile.language === "zh" ? "探索" : "Explore",
                item: `${siteUrl}/explore`,
              },
              ...(project.category
                ? [
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: project.category,
                      item: `${siteUrl}/explore/${project.category}`,
                    },
                    {
                      "@type": "ListItem",
                      position: 4,
                      name: profile.headline,
                      item: `${siteUrl}/p/${slug}`,
                    },
                  ]
                : [
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: profile.headline,
                      item: `${siteUrl}/p/${slug}`,
                    },
                  ]),
            ],
          },
          ...(profile.faqs.length > 0
            ? [
                {
                  "@type": "FAQPage",
                  "@id": `${siteUrl}/p/${slug}#faq`,
                  mainEntity: profile.faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: faq.answer,
                    },
                  })),
                },
              ]
            : []),
        ],
      }
    : null;

  // Fetch related public projects for internal linking & recommendations
  const relatedProjects = await fetchRelatedProjects(slug, project.category, project.language);
  const publicRelatedProjects = relatedProjects.map(toPublicProjectCard);

  // Safe JSON-LD serialization preventing </script> breakout & XSS
  const safeJsonLdString = jsonLd
    ? JSON.stringify(jsonLd)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029")
    : null;

  return (
    <>
      {safeJsonLdString && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdString }}
        />
      )}
      <main className="contents">
        <RunnerClient
          project={toPublicRunnerProject(project)}
          initialSourceCode={sourceCode}
          isOwner={isExactCreator}
          relatedProjects={publicRelatedProjects}
          token={token}
          hasSeoHeading={isPublicAndApproved}
        />
        {isPublicAndApproved && (
          <ProjectSeoSection
            profile={profile}
            project={toPublicRunnerProject(project)}
            relatedProjects={publicRelatedProjects}
            rawUrl={`/raw/${project.slug}/`}
          />
        )}
      </main>
    </>
  );
}

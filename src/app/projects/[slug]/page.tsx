import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ChakamDemo } from "@/components/interactive/chakam-demo";
import { HomelyDemo } from "@/components/interactive/homely-demo";
import { Shot } from "@/components/sections/project-card";
import { ExternalLink } from "@/components/ui/external-link";
import { ArrowUpRight, Download, GitHubIcon } from "@/components/ui/icons";
import { TechPill } from "@/components/ui/tech-pill";
import { caseStudies, getCaseStudy } from "@/content/case-studies";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { cn } from "@/lib/cn";

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

function load(slug: string) {
  const study = getCaseStudy(slug);
  const project = projects.find((p) => p.slug === slug);
  return study && project ? { study, project } : null;
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const found = load((await params).slug);
  if (!found) return {};
  const title = `${found.project.name}: ${found.study.tagline} — ${profile.name}`;
  return {
    title,
    description: found.study.intro,
    openGraph: { type: "article", title, description: found.study.intro },
    twitter: { card: "summary_large_image", title, description: found.study.intro },
  };
}

const tileColors = ["bg-card-sky", "bg-card-yellow", "bg-card-mint", "bg-card-pink"];

function Block({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="py-10 sm:py-14">
      <h2 id={id} className="font-display text-[clamp(1.75rem,2.5vw+1rem,2.5rem)] leading-[1.05] text-fg">
        {title}
      </h2>
      {intro && <p className="mt-3 max-w-prose text-lead text-fg-muted italic">{intro}</p>}
      <div className="mt-7">{children}</div>
    </section>
  );
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const found = load((await params).slug);
  if (!found) notFound();
  const { study, project } = found;
  const others = caseStudies.filter((c) => c.slug !== study.slug);
  const nextStudy = others[0];
  const nextProject = nextStudy && projects.find((p) => p.slug === nextStudy.slug);

  return (
    <article aria-labelledby="project-title" className="pt-8 pb-16 sm:pt-12">
      <Link href="/#projects" className="inline-flex h-11 items-center gap-1.5 text-sm font-bold text-fg-muted hover:text-accent">
        <span aria-hidden="true">←</span> All projects
      </Link>

      {/* Intro */}
      <header className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        <div>
          <p className="inline-flex -rotate-2 items-center gap-2 border-2 border-ink bg-card-yellow px-3 py-1 font-display text-sm tracking-wider text-fg uppercase">
            Case study · {project.name}
          </p>
          <h1 id="project-title" className="mt-6 font-display text-[clamp(2.25rem,5vw+1rem,4.25rem)] leading-[1.02] text-fg">
            {study.tagline}
          </h1>
          <p className="mt-6 max-w-prose text-lead text-fg-muted">{study.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.url && (
              <ExternalLink
                href={project.url}
                className="brut-sm brut-press inline-flex h-12 items-center gap-1.5 bg-btn px-5 font-bold text-btn-fg"
              >
                Try it live
                <ArrowUpRight size={16} />
              </ExternalLink>
            )}
            {project.download && (
              <a
                href={project.download.href}
                download
                className="brut-sm brut-press inline-flex h-12 items-center gap-1.5 bg-card-mint px-5 font-bold text-fg"
              >
                <Download size={16} />
                {project.download.label}
                {project.download.detail && <span className="font-normal opacity-70">· {project.download.detail}</span>}
              </a>
            )}
            {project.repo && (
              <ExternalLink
                href={project.repo}
                className="brut-sm brut-press inline-flex h-12 items-center gap-1.5 bg-surface px-5 font-bold text-fg"
              >
                <GitHubIcon size={16} aria-hidden="true" />
                Source on GitHub
              </ExternalLink>
            )}
          </div>
        </div>

        <aside aria-label="Project facts" className="brut rotate-1 bg-surface p-5 sm:p-6">
          <dl className="space-y-3 text-[0.9375rem]">
            {study.facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
                <dt className="text-fg-subtle">{fact.label}</dt>
                <dd className="text-fg">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2 border-t-2 border-dashed border-line-soft pt-5">
            {project.tech.map((id) => (
              <TechPill key={id} id={id} size="sm" />
            ))}
          </ul>
        </aside>
      </header>

      <Shot project={project} sizes="(min-width: 1280px) 1200px, 100vw" className="mt-12 mb-0" />

      {/* Numbers */}
      <ul aria-label="By the numbers" className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {study.stats.map((stat, i) => (
          <li key={stat.label} className={cn("brut p-4 sm:p-5", tileColors[i % tileColors.length], i % 2 ? "rotate-1" : "-rotate-1")}>
            <p className="font-display text-[clamp(1.875rem,3.5vw+0.5rem,3rem)] leading-none text-fg">{stat.value}</p>
            <p className="mt-3 text-sm leading-snug text-fg-muted sm:text-[0.9375rem]">{stat.label}</p>
          </li>
        ))}
      </ul>

      <Block id="problem" title={study.problem.heading}>
        <div className="max-w-prose space-y-4 text-lg leading-relaxed text-fg-muted">
          {study.problem.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Block>

      {study.flows.map((flow, f) => (
        <Block key={flow.heading} id={`flow-${f}`} title={flow.heading} intro={flow.intro}>
          <ol
            className={cn(
              "grid gap-4",
              flow.steps.length === 5 ? "md:grid-cols-2 xl:grid-cols-5" : "md:grid-cols-2 xl:grid-cols-4",
            )}
          >
            {flow.steps.map((step, i) => (
              <li key={step.title} className="brut relative flex flex-col bg-surface p-4 sm:p-5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-9 items-center justify-center border-2 border-ink font-display text-base text-[#141414]",
                    ["bg-[#b9e0f7]", "bg-[#f6c445]", "bg-[#c8f0d4]", "bg-[#f8d3e4]", "bg-[#dcd3f8]"][i % 5],
                  )}
                >
                  {i + 1}
                </span>
                <h3 className={cn("mt-3 font-display text-lg leading-snug text-fg", step.title.includes("_") && "font-mono text-base")}>
                  {step.title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Block>
      ))}

      {study.demo === "homely" && (
        <Block
          id="try"
          title="Try the search reader"
          intro="A small version of Homely's own rule-based reader, running in your browser over the app's real sample stays."
        >
          <HomelyDemo />
        </Block>
      )}

      {study.demo === "chakam" && (
        <Block
          id="try"
          title="Try a sale"
          intro="Start a sale on the counter phone, then play the customer. Chakam's own matching and ledger rules run in your browser, with pretend money."
        >
          <ChakamDemo />
        </Block>
      )}

      <Block id="guarantees" title={study.guarantees.heading}>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {study.guarantees.items.map((item) => (
            <li key={item.title} className="border-2 border-ink bg-surface p-5">
              <h3 className="font-display text-lg leading-snug text-fg">{item.title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="decisions" title="Key decisions" intro="Each choice, why it was made, and what it was chosen over.">
        <div className="brut overflow-hidden bg-surface">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] gap-6 border-b-2 border-ink bg-surface-muted px-5 py-3 text-label font-bold text-fg-subtle uppercase md:grid"
          >
            <span>Choice</span>
            <span>Why</span>
            <span>Instead of</span>
          </div>
          <ul>
            {study.decisions.map((d) => (
              <li
                key={d.choice}
                className="grid gap-1.5 border-b-2 border-dashed border-line-soft px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] md:gap-6"
              >
                <p className="font-bold text-fg">{d.choice}</p>
                <p className="text-fg-muted">
                  <span className="text-fg-subtle md:hidden">Why: </span>
                  {d.why}
                </p>
                <p className="text-fg-subtle">
                  <span className="md:hidden">Instead of: </span>
                  {d.insteadOf}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Block>

      <Block id="next" title={study.next.heading}>
        <ul className="max-w-prose space-y-3 text-lg leading-relaxed text-fg-muted">
          {study.next.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.6em] size-2 shrink-0 bg-[var(--swoosh)]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <p className="text-label font-bold text-fg-subtle uppercase">Read more in the repo</p>
          <ul className="mt-3 flex flex-wrap gap-2.5">
            {study.docs.map((doc) => (
              <li key={doc.href}>
                <ExternalLink
                  href={doc.href}
                  className="inline-flex h-10 items-center gap-1.5 border-2 border-ink bg-surface px-3 text-sm font-bold text-fg transition-colors hover:bg-card-yellow"
                >
                  {doc.label}
                  <ArrowUpRight size={14} />
                </ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </Block>

      <nav aria-label="More projects" className="mt-6 grid gap-4 border-t-3 border-ink pt-10 sm:grid-cols-2">
        {nextStudy && nextProject && (
          <Link href={`/projects/${nextStudy.slug}`} className="brut brut-press block bg-card-sky p-5 sm:p-6">
            <span className="text-label font-bold text-fg-subtle uppercase">Next case study</span>
            <span className="mt-2 block font-display text-2xl text-fg">{nextProject.name}</span>
            <span className="mt-1 block text-fg-muted">{nextStudy.tagline}</span>
          </Link>
        )}
        <Link href="/#projects" className="brut brut-press block bg-surface p-5 sm:p-6">
          <span className="text-label font-bold text-fg-subtle uppercase">Back to</span>
          <span className="mt-2 block font-display text-2xl text-fg">All projects</span>
          <span className="mt-1 block text-fg-muted">AI products, a mobile app and websites for businesses.</span>
        </Link>
      </nav>
    </article>
  );
}

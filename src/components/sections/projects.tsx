import { Section } from "@/components/ui/section";
import { projectCategories, projects } from "@/content/projects";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./project-card";

export function Projects() {
  return (
    <Section
      id="projects"
      label="Selected projects"
      count={projects.length}
      intro="AI products, a mobile app, and websites I've built for businesses."
    >
      <div className="space-y-14">
        {projectCategories.map((category) => {
          const items = projects.filter((p) => p.category === category.id);
          if (items.length === 0) return null;
          const compact = category.id === "website";
          return (
            <div key={category.id} aria-labelledby={`projects-${category.id}`} role="group">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b-2 border-ink pb-3">
                <h3 id={`projects-${category.id}`} className="font-display text-2xl text-fg">
                  {category.label}
                </h3>
                <span className="font-mono text-mono-xs text-fg-subtle">
                  {items.length} {items.length === 1 ? "project" : "projects"}
                </span>
                <p className="w-full text-fg-muted">{category.intro}</p>
              </div>
              <div className={cn("mt-6 grid gap-7 md:grid-cols-2", compact && "lg:grid-cols-3")}>
                {items.map((project, i) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    index={i}
                    featured={!compact && i === 0 && items.length % 2 === 1}
                    compact={compact}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

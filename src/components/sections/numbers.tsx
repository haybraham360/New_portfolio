import { CountUp } from "@/components/interactive/count-up";
import { projects } from "@/content/projects";
import { stats } from "@/content/stats";
import { cn } from "@/lib/cn";

const tileColors = ["bg-card-sky", "bg-card-yellow", "bg-card-mint", "bg-card-pink"];
const tilt = ["-rotate-1", "rotate-1", "-rotate-[0.5deg]", "rotate-[0.5deg]"];

export function Numbers() {
  return (
    <section aria-label="By the numbers" className="pb-6">
      <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
        {stats.map((stat, i) => {
          const project = stat.project ? projects.find((p) => p.slug === stat.project) : undefined;
          const body = (
            <>
              <span className="block font-display text-[clamp(2rem,4vw+0.5rem,3.25rem)] leading-none text-fg">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </span>
              <span className="mt-3 block text-sm leading-snug text-fg-muted sm:text-[0.9375rem]">{stat.label}</span>
              {project && (
                <span className="mt-3 block font-mono text-mono-xs text-fg-subtle">
                  {project.name} <span aria-hidden="true">→</span>
                </span>
              )}
            </>
          );
          const className = cn(
            "brut block h-full p-4 transition-[translate,rotate] duration-200 sm:p-5",
            tileColors[i % tileColors.length],
            tilt[i % tilt.length],
          );
          return (
            <li key={stat.label} className={cn(stats.length % 2 === 1 && i === stats.length - 1 && "col-span-2 lg:col-span-1")}>
              {project ? (
                <a href={`#${project.slug}-title`} className={cn(className, "brut-press hover:rotate-0")}>
                  {body}
                </a>
              ) : (
                <div className={className}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

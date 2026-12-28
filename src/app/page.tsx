import { Greeting } from "@/components/interactive/greeting";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Education } from "@/components/sections/education";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Numbers } from "@/components/sections/numbers";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { TryHomely } from "@/components/sections/try-homely";

export default function Home() {
  return (
    <>
      <Hero />
      <Numbers />
      <TryHomely />
      <Projects />
      <About />
      <Skills />
      <Experience />
      <Education />
      <Contact />
      <Greeting targetId="projects" />
    </>
  );
}

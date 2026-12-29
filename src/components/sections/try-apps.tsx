import { AppDemos } from "@/components/interactive/app-demos";
import { Section } from "@/components/ui/section";

export function TryApps() {
  return (
    <Section
      id="try"
      label="Try my apps"
      intro="Two of my mobile apps, working right here in your browser. Pick one."
    >
      <AppDemos />
    </Section>
  );
}

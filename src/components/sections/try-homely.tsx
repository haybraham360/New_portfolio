import { HomelyDemo } from "@/components/interactive/homely-demo";
import { Section } from "@/components/ui/section";

export function TryHomely() {
  return (
    <Section
      id="try"
      label="Try it: search like you text"
      intro={
        <>
          Homely, my mobile app, finds a short stay in Nigeria from a sentence, in English, Pidgin or a mix. Type
          one below. This is a small version of the app&rsquo;s own reader, running in your browser.
        </>
      }
    >
      <HomelyDemo />
    </Section>
  );
}

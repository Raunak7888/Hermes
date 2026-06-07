import { Navbar }       from "@/components/Navbar";
import { Hero }         from "@/sections/Hero";
import { Features }     from "@/sections/Features";
import { Showcase }     from "@/sections/Showcase";
import { WhyHermes }    from "@/sections/WhyHermes";
import { Testimonials } from "@/sections/Testimonials";
import { FAQ }          from "@/sections/FAQ";
import { CTA }          from "@/sections/CTA";
import { Footer }       from "@/sections/Footer";

export default function LandingPage() {
  return (
    <div style={{ background: "var(--bg-root)", color: "var(--fg)", overflowX: "hidden", minHeight: "100dvh" }}>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Showcase />
        <WhyHermes />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
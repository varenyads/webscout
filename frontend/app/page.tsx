import { ComparisonVsOthers } from "@/components/landing/ComparisonVsOthers";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Footer } from "@/components/layout/Footer";

export default function HomePage(): React.JSX.Element {
  return (
    <>
      <Hero />
      <HowItWorks />
      <ComparisonVsOthers />
      <FeatureGrid />
      <Footer />
    </>
  );
}

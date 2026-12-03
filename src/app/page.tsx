import { DocumentationSection } from "@/components/DocumentationSection";
import { DownloadProvider } from "@/components/DownloadProvider";
import { FaqSection } from "@/components/FaqSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  return (
    <DownloadProvider>
      <div className="flex min-h-screen flex-col bg-[#14141e] text-[#f4f4f8]">
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <FeaturesSection />
          <DocumentationSection />
          <FaqSection />
        </main>
        <Footer />
      </div>
    </DownloadProvider>
  );
}

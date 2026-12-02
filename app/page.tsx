import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import StoryScroll from "@/components/StoryScroll";
import BeforeAfter from "@/components/BeforeAfter";
import Gallery from "@/components/Gallery";
import UploadBanner from "@/components/UploadBanner";
import Process from "@/components/Process";
import QuoteWizard from "@/components/QuoteWizard";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services />
        <StoryScroll />
        <BeforeAfter />
        <Gallery />
        <UploadBanner />
        <Process />
        <QuoteWizard />
      </main>
      <Footer />
    </>
  );
}

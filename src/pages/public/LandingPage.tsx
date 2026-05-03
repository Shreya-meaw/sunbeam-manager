import HeroSection from "@/components/landing/hero/HeroSection";
import UnveilSection from "@/components/landing/unveil/UnveilSection";
import ServicesSection from "@/components/landing/services/ServicesSection";
import TrustSection from "@/components/landing/trust/TrustSection";
import BlogSection from "@/components/landing/blog/BlogSection";
import FAQSection from "@/components/landing/faq/FAQSection";
import ConnectSection from "@/components/landing/connect/ConnectSection";
import Footer from "@/components/landing/footer/Footer";
import FloatingButtons from "@/components/landing/floating/FloatingButtons";

const LandingPage = () => (
  <>
    <HeroSection />
    <UnveilSection />
    <ServicesSection />
    <TrustSection />
    <BlogSection />
    <FAQSection />
    <ConnectSection />
    <Footer />
    <FloatingButtons />
  </>
);

export default LandingPage;

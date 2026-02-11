import { Routes, Route, useLocation } from "react-router-dom";

import LenisScroll from "./components/lenis-scroll";
import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Login from "./components/Login";

import HeroSection from "./sections/hero-section";
import TrustedCompanies from "./sections/trusted-companies";
import Features from "./sections/features";
import WorkflowSteps from "./sections/workflow-steps";
import Testimonials from "./sections/testimonials";
import PricingPlans from "./sections/pricing-plans";
import CallToAction from "./sections/call-to-action";
import ContactSection from "./sections/ContactSection";

import ThumbnailGenerator from "./pages/Genrate";
import ThumbnailCreator from "./pages/Genrate";
import MyGenration from "./pages/MyGenration";
import ContactUs from "./pages/ContactUs";
import Pricing from "./pages/Pricing";
import { useEffect } from "react";

function Home() {
  return (
    <>
      <div className="fixed inset-0 overflow-hidden -z-20 pointer-events-none">
        <div className="absolute rounded-full top-80 left-2/5 -translate-x-1/2 size-130 bg-[#D10A8A] blur-[100px]" />
        <div className="absolute rounded-full top-80 right-0 -translate-x-1/2 size-130 bg-[#2E08CF] blur-[100px]" />
        <div className="absolute rounded-full top-0 left-1/2 -translate-x-1/2 size-130 bg-[#F26A06] blur-[100px]" />
      </div>

      <main className="px-4">
        <HeroSection />
        <TrustedCompanies />
        <Features />
        <WorkflowSteps />
        <Testimonials />
        <PricingPlans />
        <ContactSection />
        <CallToAction />
      </main>
    </>
  );
}

export default function App() {
  const {pathname} = useLocation()

  useEffect(()=>{
    window.scrollTo(0,0)
  },[pathname])
  return (
    <>
      <LenisScroll />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
    
        <Route path="/genrate" element={<ThumbnailGenerator />} />
        <Route path="/genrate/:id" element={<ThumbnailCreator />} />
        <Route path="/my-genration" element={<MyGenration />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/login" element={<Login />} />
      </Routes>

      <Footer />
    </>
  );
}

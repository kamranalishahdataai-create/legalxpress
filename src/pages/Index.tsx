import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { DoorCrashers } from "@/components/home/DoorCrashers";
import { ServicesTeaser } from "@/components/home/ServicesTeaser";
import { CaseAnalysisTeaser } from "@/components/home/CaseAnalysisTeaser";
import { ContractLibraryTeaser } from "@/components/home/ContractLibraryTeaser";
import { SubscriptionsTeaser } from "@/components/home/SubscriptionsTeaser";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { MembershipTeaser } from "@/components/home/MembershipTeaser";
import { ExploreMore } from "@/components/home/ExploreMore";
import { MemberShowcase } from "@/components/home/MemberShowcase";
import { PriceMatchPromo } from "@/components/home/PriceMatchPromo";
import { HolidayPromoBanner } from "@/components/home/HolidayPromoBanner";
import { CTA } from "@/components/home/CTA";
import { QandA } from "@/components/home/QandA";

const Index = () => {
  return (
    <Layout showSectionNav>
      <Hero />
      <HolidayPromoBanner />
      <PriceMatchPromo />
      <DoorCrashers />
      <ServicesTeaser />
      <CaseAnalysisTeaser />
      <ContractLibraryTeaser />
      <SubscriptionsTeaser />
      <WhyChooseUs />
      <MembershipTeaser />
      <MemberShowcase />
      <ExploreMore />
      <QandA />
      <CTA />
    </Layout>
  );
};

export default Index;

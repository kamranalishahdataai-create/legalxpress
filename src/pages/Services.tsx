import { ProviderNotice, PriceNotice } from "@/components/legal/PracticeNotice";
import { BusinessMembershipExtensions, MembershipAddOns } from "@/components/membership/MembershipExtensions";
import { JURISDICTION_NOTICE } from "@/data/practiceTerms";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Building2, 
  FileText, 
  Users, 
  ShoppingCart, 
  Home, 
  Heart, 
  Scale,
  Landmark,
  Send,
  FlaskConical,
  ArrowRight,
  Check
} from "lucide-react";

import incorporationsImg from "@/assets/services/incorporations.jpg";
import minuteBooksImg from "@/assets/services/minute-books.jpg";
import shareholderImg from "@/assets/services/shareholder-agreements.jpg";
import procurementImg from "@/assets/services/procurement.jpg";
import realEstateImg from "@/assets/services/real-estate.jpg";
import divorceImg from "@/assets/services/divorce.jpg";
import litigationImg from "@/assets/services/litigation.jpg";

const services = [
  {
    id: "incorporations",
    slug: "incorporations",
    icon: Building2,
    image: incorporationsImg,
    title: "Incorporations",
    description: "Federal and Ontario business incorporation services with complete documentation and compliance support.",
    features: [
      "Federal & Ontario incorporations",
      "Articles of incorporation drafting",
      "Initial organizational resolutions",
      "Share structure setup",
      "Corporate name search & registration",
      "CRA business number registration",
    ],
  },
  {
    id: "minute-books",
    slug: "minute-books",
    icon: FileText,
    image: minuteBooksImg,
    title: "Minute Books",
    description: "Professional minute book preparation, maintenance, and annual updates for corporate governance.",
    features: [
      "Initial minute book setup",
      "Annual resolutions & updates",
      "Share certificates & registers",
      "Director & officer records",
      "Meeting minutes preparation",
      "Corporate seal arrangement",
    ],
  },
  {
    id: "shareholder",
    slug: "shareholder-agreements",
    icon: Users,
    image: shareholderImg,
    title: "Shareholder Agreements",
    description: "Comprehensive shareholder agreements tailored to protect your business interests and relationships.",
    features: [
      "Customized shareholder agreements",
      "Buy-sell provisions",
      "Drag-along & tag-along rights",
      "Dispute resolution mechanisms",
      "Non-compete clauses",
      "Exit strategy planning",
    ],
  },
  {
    id: "procurement",
    slug: "procurement",
    icon: ShoppingCart,
    image: procurementImg,
    title: "Procurement Law",
    description: "Navigate complex procurement processes with legal support on bids, contracts, and disputes.",
    features: [
      "RFP response review",
      "Bid protest & appeals",
      "Government contract negotiation",
      "Compliance review",
      "Debriefing representation",
      "Procurement dispute resolution",
    ],
  },
  {
    id: "real-estate",
    slug: "",
    icon: Home,
    image: realEstateImg,
    title: "Residential Real Estate",
    description: "Referral to independent licensed real estate lawyers for purchases, sales and refinancing. LegalXpress does not provide the referred lawyer’s services.",
    features: [
      "Purchase & sale transactions",
      "Title search & insurance",
      "Mortgage documentation",
      "Transfer of ownership",
      "Refinancing services",
      "Property tax adjustments",
    ],
  },
  {
    id: "escrow-agent",
    slug: "escrow-agent",
    icon: Landmark,
    image: minuteBooksImg,
    title: "Escrow Agent Services",
    description: "Neutral escrow of funds and closing documents held in a lawyer's trust account until conditions are met.",
    features: [
      "Funds held in a lawyer's trust account",
      "Escrow agreement drafting & review",
      "Share purchase & asset sale closings",
      "Holdback and earn-out administration",
      "Document escrow & conditional release",
      "Written confirmation of release conditions",
    ],
  },
  {
    id: "litigation",
    slug: "litigation",
    icon: Scale,
    image: litigationImg,
    title: "Corporate Litigation",
    description: "Strategic representation in corporate disputes, contract breaches, and commercial litigation.",
    features: [
      "Contract dispute resolution",
      "Shareholder disputes",
      "Commercial litigation",
      "Breach of fiduciary duty",
      "Business tort claims",
      "Settlement negotiation",
    ],
  },
];

export default function Services() {
  return (
    <Layout>
      {/* Hero */}
      <section className="py-20 hero-gradient">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
            Membership Services & Add-ons
          </h1>
          <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto font-body">
            Member access to Ontario-licensed lawyers at discounted rates, with independent referrals for other matters.
          </p>
        </div>
      </section>

      <section className="py-12 bg-background"><div className="container gutter-x max-w-6xl">
        <h2 className="font-display text-3xl font-bold">Business memberships</h2>
        <p className="text-muted-foreground mt-3">Access corporate legal support through Business Starter and Corporate Packages A, B and C.</p>
        <Button variant="link" className="px-0 mt-3" asChild><Link to="/subscriptions">Compare business memberships<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        <BusinessMembershipExtensions />
        <MembershipAddOns />
      </div></section>

      <section className="py-12 bg-muted/30"><div className="container gutter-x max-w-6xl">
        <h2 className="font-display text-3xl font-bold mb-4">Contracts & Templates</h2>
        <p className="text-muted-foreground mb-5">Explore the Contract Library as a separate document resource. Templates are informational and are not a substitute for advice from your lawyer.</p>
        <Button asChild><Link to="/contracts">Open Contract Library<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </div></section>
      <section className="py-12 bg-background"><div className="container gutter-x max-w-6xl">
        <h2 className="font-display text-3xl font-bold mb-4">Case Law Research Tool</h2>
        <p className="text-muted-foreground mb-5">Research published cases using an informational tool, separate from a lawyer’s advice or representation.</p>
        <Button variant="outline" asChild><Link to="/case-analysis">Search case law<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </div></section>

      {/* Services List */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 sm:px-6 lg:px-8">
          <p className="text-sm text-muted-foreground mb-6">{JURISDICTION_NOTICE}</p><PriceNotice className="mb-10" /><div className="space-y-16">
            {services.map((service, index) => (
              <div
                key={service.id}
                id={service.id}
                className={`grid lg:grid-cols-2 gap-12 items-center ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
              >
                <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary/10 mb-6">
                    <service.icon className="h-7 w-7 text-secondary" />
                  </div>
                  <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                    {service.title}
                  </h2>
                  <p className="text-lg text-muted-foreground font-body mb-6">
                    {service.description}
                  </p><ProviderNotice kind={service.id === "real-estate" ? "referral" : "lawyer"} />
                  <ul className="space-y-3 mb-8">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary/10">
                          <Check className="h-3.5 w-3.5 text-secondary" />
                        </div>
                        <span className="text-foreground font-body">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3">
                    <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground" asChild>
                      <Link to={service.id === "real-estate" ? "/affiliates" : "/book"}>
                        {service.id === "real-estate" ? "View referral options" : "Book Consultation"}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    {service.slug ? (
                      <Button variant="outline" asChild>
                        <Link to={`/services/${service.slug}`}>Learn More</Link>
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className={`rounded-2xl overflow-hidden border border-border shadow-lg ${index % 2 === 1 ? "lg:order-1" : ""}`}>
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-auto object-cover aspect-video"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-bold text-foreground mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-muted-foreground font-body mb-8 max-w-2xl mx-auto">
            Book your free 30-minute consultation today and let us help you 
            with your legal needs.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground" asChild>
              <Link to="/book">Book Free Consultation</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}

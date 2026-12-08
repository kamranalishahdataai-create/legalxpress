import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, FlaskConical, Globe, Phone, ShieldCheck } from "lucide-react";
import { ADD_ON_DISCOUNT_NOTE, E2_MEMBERSHIP_PRICE_NOTE, EB5_MEMBERSHIP_NOTE, MEMBERSHIP_ADD_ONS } from "@/data/membershipExtensions";

export function BusinessMembershipExtensions() {
  return <div className="mt-10 grid md:grid-cols-2 gap-5">
    <article id="business-sred" className="bg-card border border-border rounded-lg p-6 flex flex-col">
      <FlaskConical className="h-6 w-6 text-secondary mb-3" />
      <p className="text-xs uppercase text-muted-foreground mb-1">Business membership support</p>
      <h3 className="font-display text-xl font-bold mb-2">SR&ED & Innovation support</h3>
      <p className="text-sm text-muted-foreground mb-4 flex-1">Business members can access roster-lawyer support for SR&ED tax credit claims, IP ownership and CRA reviews at member rates. Scope and fees are confirmed in writing by the providing lawyer; technical and accounting work is separate.</p>
      <Button variant="outline" className="gap-2 self-start" asChild><Link to="/services/sred">Explore SR&ED support<ArrowRight className="h-4 w-4" /></Link></Button>
    </article>
    <article id="immigration-membership" className="bg-card border border-border rounded-lg p-6 flex flex-col">
      <Globe className="h-6 w-6 text-secondary mb-3" />
      <p className="text-xs uppercase text-muted-foreground mb-1">Separate membership plan</p>
      <h3 className="font-display text-xl font-bold mb-2">US Business Immigration Membership</h3>
      <p className="text-lg font-semibold mb-2">{E2_MEMBERSHIP_PRICE_NOTE}</p>
      <p className="text-sm text-muted-foreground mb-4">Membership gives access to roster lawyers for agreed Canadian-law transaction support. US immigration advice and filings require separately retained US-licensed counsel. Lawyer acceptance, scope and any separate fees are confirmed in writing; no visa outcome is guaranteed.</p>
      <div className="flex flex-wrap gap-4 mb-5"><Link className="text-secondary underline" to="/services/e2-visa">E-2 plan details</Link><Link className="text-secondary underline" to="/services/eb5-visa">EB-5 details</Link></div>
      <p className="font-semibold text-sm mb-4">{EB5_MEMBERSHIP_NOTE}</p>
      <div className="flex flex-wrap gap-3 mt-auto"><Button asChild><Link to="/book?service=e2-visa">Discuss E-2 membership<ArrowRight className="ml-2 h-4 w-4" /></Link></Button><Button variant="outline" asChild><a href="tel:+16472009104"><Phone className="mr-2 h-4 w-4" />Call about EB-5</a></Button></div>
    </article>
  </div>;
}

export function MembershipAddOns() {
  return <div id="membership-add-ons" className="mt-10 border-t border-border pt-8">
    <div className="flex items-center gap-3 mb-3"><ShieldCheck className="h-6 w-6 text-secondary" /><h3 className="font-display text-2xl font-bold">Add-ons for any plan</h3></div>
    <p className="text-muted-foreground mb-5 max-w-3xl">{ADD_ON_DISCOUNT_NOTE}</p>
    <div className="flex flex-wrap gap-3">{MEMBERSHIP_ADD_ONS.map(addOn => <Button key={addOn.slug} variant="outline" asChild><Link to={`/services/${addOn.slug}`}>{addOn.title}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>)}<Button asChild><Link to="/book">Discuss add-ons</Link></Button></div>
  </div>;
}
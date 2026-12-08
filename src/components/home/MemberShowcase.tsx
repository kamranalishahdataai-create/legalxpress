import { Ticket, Handshake, ArrowRight } from "lucide-react";
import { EXECUTIVE_FIRST_TIME_DISCOUNT } from "@/data/personalPlans";

const items = [
  {
    icon: Ticket,
    label: "Monthly member draw",
    title: "Win a free year of services or a mystery prize",
    body: "Each month one member is picked to win either one year of free legal services through our roster lawyers or a mystery cash-value prize. Free to enter, with no purchase or extra payment required.",
    cta: "See draw rules",
    href: "/terms",
  },
  {
    icon: Handshake,
    label: `${EXECUTIVE_FIRST_TIME_DISCOUNT}% off`,
    title: "Professional referral network",
    body: `Every member, on any plan, gets ${EXECUTIVE_FIRST_TIME_DISCOUNT}% off their first service with an independent professional in our referral network, such as accountants and immigration consultants. LegalXpress does not receive referral fees.`,
    cta: "Explore the network",
    href: "/affiliates",
  },
];

export function MemberShowcase() {
  return (
    <section id="member-perks" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-medium text-secondary font-body tracking-widest uppercase mb-3">Member perks</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">More value with your membership</h2>
          <p className="text-muted-foreground font-body">A monthly free draw and trusted professionals at a discount.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {items.map((it) => (
            <div key={it.title} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/15">
                  <it.icon className="h-5 w-5 text-secondary" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-forest font-body">{it.label}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">{it.title}</h3>
              <p className="text-sm text-muted-foreground font-body leading-relaxed flex-1">{it.body}</p>
              <a href={it.href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-secondary transition-colors font-body">
                {it.cta} <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground font-body max-w-3xl mx-auto">
          Draw entry is open to members, with a free no-purchase entry option and a skill-testing question required to claim a prize. Not tied to referrals. Legal services are provided by independent roster lawyers, who may decline a matter after their own conflict check. Referral partners are independent and responsible for their own services.
        </p>
      </div>
    </section>
  );
}

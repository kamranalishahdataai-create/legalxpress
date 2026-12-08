import { DollarSign, ArrowRight } from "lucide-react";

export function PriceMatchPromo() {
  return (
    <section id="price-match" className="py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-3xl bg-foreground text-background p-8 md:p-12 grid md:grid-cols-[1fr_auto] gap-8 items-center shadow-lg">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary/20 text-secondary px-4 py-1.5 mb-4">
              <DollarSign className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-widest font-body">PriceMatch</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">Got a quote from another lawyer? Ask us to match it.</h2>
            <p className="font-body text-background/75 max-w-2xl">
              Open to everyone, no membership needed. Send us a written quote for the same work from a lawyer you haven't hired yet. A roster lawyer reviews the scope and may offer to match the price.
            </p>
          </div>
          <a href="/price-match" className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary text-secondary-foreground px-7 py-4 font-semibold font-body hover:opacity-90 transition-opacity whitespace-nowrap">
            Request a quote <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

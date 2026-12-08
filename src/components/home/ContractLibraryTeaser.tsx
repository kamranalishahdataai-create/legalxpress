import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const items = [
  { title: "Ready-to-use templates", text: "Agreements, notices and business documents you can fill in yourself." },
  { title: "Download anytime", text: "Billed per month with no term; Professional members get downloads included (fair use)." },
  { title: "Not legal advice", text: "Templates are an informational tool. Book a roster lawyer for a review." },
];

export function ContractLibraryTeaser() {
  return (
    <section id="contracts" className="section-y bg-background border-b border-border">
      <div className="container gutter-x">
        <div className="grid md:grid-cols-2 gap-10 lg:gap-20 items-start">
          <div>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-forest mb-3">Contracts & Templates</p>
            <h2 className="font-display text-3xl md:text-4xl font-medium mb-5">A contract library you can use today.</h2>
            <p className="text-muted-foreground mb-7">A non-legal template tool. Templates are not personalised legal advice and are not reviewed by a lawyer unless you book a review.</p>
            <div className="flex flex-wrap gap-3">
              <Button className="gap-2" asChild><Link to="/contracts">Browse the Contract Library <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button variant="outline" asChild><Link to="/book">Book a lawyer review</Link></Button>
            </div>
          </div>
          <div>
            {items.map((item) => (
              <div key={item.title} className="py-4 border-t border-border">
                <h3 className="font-display text-lg mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

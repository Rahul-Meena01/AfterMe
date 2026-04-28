import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    features: ["Up to 10 vault items", "Up to 2 trusted people", "Up to 2 sealed messages", "No file uploads"],
    cta: "Start for free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    sub: "or $79/year",
    features: ["Unlimited vault items", "Unlimited trusted people", "Unlimited sealed messages", "File uploads (up to 500MB)", "Emergency kit PDF", "Priority support"],
    cta: "Start Pro free for 14 days",
    highlighted: true,
  },
  {
    name: "Family",
    price: "$19",
    period: "/month",
    features: ["Everything in Pro", "Up to 5 family sub-accounts", "Shared family asset register"],
    cta: "Start Family free for 14 days",
    highlighted: false,
  },
];

const Pricing = () => (
  <div className="min-h-screen bg-background">
    <nav className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
      <Link to="/" className="font-heading text-[22px] text-foreground">
        After<span className="text-accent-green">Me</span>
      </Link>
      <div className="flex items-center gap-3">
        <Link to="/sign-in"><Button variant="ghost" size="sm">Sign in</Button></Link>
        <Link to="/sign-up"><Button size="sm">Get started</Button></Link>
      </div>
    </nav>

    <section className="max-w-4xl mx-auto px-6 py-20">
      <h1 className="font-heading text-[40px] font-light text-center text-foreground mb-4">Simple pricing</h1>
      <p className="text-[15px] text-muted-foreground text-center mb-14 max-w-md mx-auto">Choose a plan that fits your needs. Upgrade or downgrade anytime.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map(plan => (
          <div key={plan.name} className={`afterme-card flex flex-col ${plan.highlighted ? "border-2 !border-accent-blue relative" : ""}`}>
            {plan.highlighted && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent-blue text-primary-foreground text-[11px] px-3 py-0.5 rounded-full font-medium">Recommended</span>
            )}
            <h3 className="font-heading text-[22px] font-normal text-foreground">{plan.name}</h3>
            <div className="mt-2 mb-1">
              <span className="text-[32px] font-heading font-light text-foreground">{plan.price}</span>
              <span className="text-[14px] text-muted-foreground">{plan.period}</span>
            </div>
            {plan.sub && <p className="text-[12px] text-muted-foreground mb-3">{plan.sub}</p>}
            {!plan.sub && <div className="mb-3" />}
            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map(f => (
                <li key={f} className="text-[13px] text-muted-foreground flex items-start gap-2">
                  <span className="text-accent-green mt-0.5">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link to="/sign-up">
              <Button variant={plan.highlighted ? "default" : "outline"} className="w-full">{plan.cta}</Button>
            </Link>
          </div>
        ))}
      </div>
      <p className="text-center text-[13px] text-muted-foreground mt-8">No credit card required for free plan. Cancel anytime. Your data is always exportable.</p>
    </section>
  </div>
);

export default Pricing;

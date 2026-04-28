import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Lock, Users, Mail } from "lucide-react";

const features = [
  {
    icon: Lock,
    title: "Your vault",
    text: "Store accounts, passwords, insurance policies, and legal documents — all AES-256 encrypted.",
  },
  {
    icon: Users,
    title: "Trusted people",
    text: "Assign who gets access to what. Your executor sees everything. Your children get their messages.",
  },
  {
    icon: Mail,
    title: "Sealed messages",
    text: "Write letters to the people you love. They're delivered only when the time comes.",
  },
];

const securityBadges = ["AES-256-GCM", "PBKDF2 key derivation", "Zero-knowledge"];

const pricingPlans = [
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
    features: ["Unlimited vault items", "Unlimited trusted people", "Unlimited sealed messages", "File uploads (500MB)", "Emergency kit PDF", "Priority support"],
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

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <h1 className="font-heading text-[22px] text-foreground">
          After<span className="text-accent-green">Me</span>
        </h1>
        <div className="flex items-center gap-3">
          <Link to="/sign-in">
            <Button variant="ghost" size="sm">Sign in</Button>
          </Link>
          <Link to="/sign-up">
            <Button size="sm">Get started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-24 text-center">
        <h2 className="font-heading text-[52px] font-light leading-[1.15] text-foreground mb-6">
          Everything you'd leave behind,
          <br />
          finally organised.
        </h2>
        <p className="text-[16px] text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
          When you're gone, your family shouldn't spend weeks hunting for passwords, accounts, insurance, and wishes. AfterMe keeps it all in one private, encrypted place.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/sign-up">
            <Button size="lg">Start for free</Button>
          </Link>
          <Button variant="outline" size="lg">See how it works</Button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="afterme-card text-center">
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mx-auto mb-4">
                <f.icon className="w-5 h-5 text-muted-foreground" />
              </div>
              <h3 className="font-heading text-[18px] font-normal text-foreground mb-2">{f.title}</h3>
              <p className="text-[14px] text-muted-foreground leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-heading text-[32px] font-light mb-4">Zero-knowledge encryption</h2>
          <p className="text-[15px] opacity-80 leading-relaxed mb-8 max-w-xl mx-auto">
            AfterMe cannot read your data. Your vault is encrypted with AES-256 using your master password before it ever reaches our servers. Not even our engineers can access your information.
          </p>
          <div className="flex items-center justify-center gap-3">
            {securityBadges.map((b) => (
              <span key={b} className="px-3 py-1 rounded-full border border-primary-foreground/20 text-[12px] opacity-70">
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 py-24">
        <h2 className="font-heading text-[32px] font-light text-center text-foreground mb-12">Simple pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`afterme-card flex flex-col ${plan.highlighted ? "border-2 !border-accent-blue relative" : ""}`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent-blue text-primary-foreground text-[11px] px-3 py-0.5 rounded-full font-medium">
                  Recommended
                </span>
              )}
              <h3 className="font-heading text-[22px] font-normal text-foreground">{plan.name}</h3>
              <div className="mt-2 mb-4">
                <span className="text-[32px] font-heading font-light text-foreground">{plan.price}</span>
                <span className="text-[14px] text-muted-foreground">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="text-[13px] text-muted-foreground flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Button variant={plan.highlighted ? "default" : "outline"} className="w-full">
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>
        <p className="text-center text-[13px] text-muted-foreground mt-8">
          No credit card required for free plan. Cancel anytime. Your data is always exportable.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-between">
          <div>
            <span className="font-heading text-[16px] text-foreground">After<span className="text-accent-green">Me</span></span>
            <span className="text-[13px] text-muted-foreground ml-3">Your digital estate, organised.</span>
          </div>
          <div className="flex gap-4 text-[13px] text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Security</a>
            <a href="#" className="hover:text-foreground transition-colors">How it works</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

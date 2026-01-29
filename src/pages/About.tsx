import { Heart, Users, Globe, Shield, Award, Clock } from "lucide-react";
import { Header } from "@/components/Header";
import { FeatureCard } from "@/components/FeatureCard";

const values = [
  {
    icon: Heart,
    title: "Life First",
    description: "Every feature we build is designed with one goal: saving lives faster and more effectively.",
    variant: "emergency" as const,
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Our network of verified doctors represents the best of medical professionals who volunteer their expertise.",
    variant: "medical" as const,
  },
  {
    icon: Globe,
    title: "Global Reach",
    description: "We're expanding our coverage to ensure help is available wherever emergencies occur.",
    variant: "success" as const,
  },
  {
    icon: Shield,
    title: "Trust & Safety",
    description: "Rigorous verification processes ensure only qualified medical professionals join our network.",
    variant: "medical" as const,
  },
  {
    icon: Award,
    title: "Excellence",
    description: "We maintain the highest standards in emergency response technology and medical protocols.",
    variant: "emergency" as const,
  },
  {
    icon: Clock,
    title: "Speed Matters",
    description: "Our technology is optimized for the fastest possible connection between patients and responders.",
    variant: "success" as const,
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Bridging the Gap Between{" "}
                <span className="text-gradient-emergency">Emergency & Care</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                PulseAlert was founded on a simple but powerful idea: in a medical
                emergency, the minutes before an ambulance arrives can make all the
                difference. We connect people in crisis with verified medical
                professionals nearby who can provide critical first aid.
              </p>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-4">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Every year, thousands of lives are lost simply because medical help
                  couldn't arrive in time. We're changing that by creating a
                  decentralized network of verified doctors who can respond to
                  emergencies in their vicinity.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  When someone triggers an SOS, we instantly notify nearby doctors,
                  dispatch ambulances, and provide real-time navigation—all within
                  seconds. This rapid response system has already helped save
                  thousands of lives.
                </p>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-3xl blur-2xl" />
                <div className="relative bg-card rounded-2xl p-8 border border-border">
                  <div className="grid grid-cols-2 gap-6 text-center">
                    <div>
                      <div className="text-4xl font-bold text-primary mb-2">15K+</div>
                      <div className="text-sm text-muted-foreground">Lives Saved</div>
                    </div>
                    <div>
                      <div className="text-4xl font-bold text-secondary mb-2">2.5K+</div>
                      <div className="text-sm text-muted-foreground">Verified Doctors</div>
                    </div>
                    <div>
                      <div className="text-4xl font-bold text-accent mb-2">4.2m</div>
                      <div className="text-sm text-muted-foreground">Avg Response</div>
                    </div>
                    <div>
                      <div className="text-4xl font-bold text-foreground mb-2">50+</div>
                      <div className="text-sm text-muted-foreground">Cities</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">Our Values</h2>
              <p className="text-muted-foreground">
                The principles that guide everything we do at PulseAlert.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {values.map((value, index) => (
                <FeatureCard
                  key={index}
                  icon={value.icon}
                  title={value.title}
                  description={value.description}
                  variant={value.variant}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Join Our Mission
              </h2>
              <p className="text-muted-foreground mb-8">
                Whether you're a medical professional looking to make a difference,
                or someone who wants to help save lives—there's a place for you at
                PulseAlert.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/register"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg gradient-medical text-secondary-foreground font-medium shadow-medical"
                >
                  Register as Doctor
                </a>
                <a
                  href="mailto:contact@pulsealert.com"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-border bg-card text-foreground font-medium hover:bg-muted transition-colors"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-emergency flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground fill-current" />
              </div>
              <span className="font-bold text-foreground">PulseAlert</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 PulseAlert. Saving lives, one response at a time.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import {
  Heart,
  Shield,
  MapPin,
  Clock,
  Users,
  Bell,
  Ambulance,
  Stethoscope,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { SOSButton } from "@/components/SOSButton";
import { FeatureCard } from "@/components/FeatureCard";
import { StatsCard } from "@/components/StatsCard";

const features = [
  {
    icon: Bell,
    title: "Instant SOS Alerts",
    description:
      "One-touch emergency activation that immediately notifies nearby verified medical professionals.",
    variant: "emergency" as const,
  },
  {
    icon: MapPin,
    title: "Live GPS Tracking",
    description:
      "Real-time location sharing ensures responders can navigate directly to you with precision.",
    variant: "medical" as const,
  },
  {
    icon: Stethoscope,
    title: "Verified Doctors",
    description:
      "All medical professionals are thoroughly verified with credentials and background checks.",
    variant: "success" as const,
  },
  {
    icon: Ambulance,
    title: "Ambulance Integration",
    description:
      "Simultaneous alerts to ambulance services ensure comprehensive emergency response.",
    variant: "emergency" as const,
  },
  {
    icon: Clock,
    title: "Rapid Response",
    description:
      "Average response time under 5 minutes with nearby doctors providing immediate first aid.",
    variant: "medical" as const,
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "End-to-end encryption protects your medical data and personal information.",
    variant: "success" as const,
  },
];

const stats = [
  { icon: Users, label: "Verified Doctors", value: "2,500+", variant: "medical" as const },
  { icon: Heart, label: "Lives Saved", value: "15,000+", variant: "emergency" as const },
  { icon: Clock, label: "Avg Response Time", value: "4.2 min", variant: "success" as const },
  { icon: MapPin, label: "Cities Covered", value: "50+", variant: "default" as const },
];

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
        <div className="absolute top-40 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left content */}
            <div className="space-y-8 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Heart className="w-4 h-4" />
                <span>Emergency Response Reimagined</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Every Second Counts.{" "}
                <span className="text-gradient-emergency">Save Lives</span> with
                Pulse Alert.
              </h1>

              <p className="text-lg text-muted-foreground max-w-xl">
                Connect instantly with verified doctors nearby during medical
                emergencies. Our real-time response system ensures help arrives
                before the ambulance.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="gradient-emergency shadow-emergency" asChild>
                  <Link to="/emergency-active">
                    <Heart className="w-5 h-5 mr-2" />
                    Get Emergency Help
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/doctor-dashboard">
                    <Stethoscope className="w-5 h-5 mr-2" />
                    Join as Doctor
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right content - SOS Button */}
            <div className="flex justify-center items-center min-h-[400px]">
              <SOSButton size="large" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <StatsCard
                key={index}
                icon={stat.icon}
                label={stat.label}
                value={stat.value}
                variant={stat.variant}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How Pulse Alert{" "}
              <span className="text-gradient-emergency">Saves Lives</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Our comprehensive emergency response system connects you with medical
              help when every second matters.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                variant={feature.variant}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Ready to Make a Difference?
            </h2>
            <p className="text-lg text-muted-foreground">
              Join our network of verified medical professionals and help save lives
              in your community. Every doctor counts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="gradient-medical shadow-medical" asChild>
                <Link to="/register">
                  <Stethoscope className="w-5 h-5 mr-2" />
                  Register as Doctor
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/about">Learn More About Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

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

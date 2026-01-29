import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  variant?: "default" | "emergency" | "medical" | "success";
  className?: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  variant = "default",
  className,
}: FeatureCardProps) {
  const iconVariants = {
    default: "bg-muted text-foreground",
    emergency: "gradient-emergency text-primary-foreground shadow-emergency",
    medical: "gradient-medical text-secondary-foreground shadow-medical",
    success: "gradient-success text-accent-foreground",
  };

  return (
    <div
      className={cn(
        "group p-6 rounded-2xl bg-card border border-border transition-all duration-300 hover:shadow-lg hover:-translate-y-1",
        className
      )}
    >
      <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center mb-4", iconVariants[variant])}>
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}

import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "emergency" | "medical" | "success";
  className?: string;
}

export function StatsCard({
  icon: Icon,
  label,
  value,
  trend,
  variant = "default",
  className,
}: StatsCardProps) {
  const variants = {
    default: "bg-card",
    emergency: "bg-primary/5 border-primary/20",
    medical: "bg-secondary/5 border-secondary/20",
    success: "bg-accent/5 border-accent/20",
  };

  const iconVariants = {
    default: "bg-muted text-muted-foreground",
    emergency: "gradient-emergency text-primary-foreground",
    medical: "gradient-medical text-secondary-foreground",
    success: "gradient-success text-accent-foreground",
  };

  return (
    <Card className={cn(variants[variant], "transition-all hover:shadow-md", className)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={cn("p-3 rounded-xl", iconVariants[variant])}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-foreground">{value}</p>
              {trend && (
                <span
                  className={cn(
                    "text-xs font-medium",
                    trend.isPositive ? "text-accent" : "text-primary"
                  )}
                >
                  {trend.isPositive ? "+" : "-"}
                  {Math.abs(trend.value)}%
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

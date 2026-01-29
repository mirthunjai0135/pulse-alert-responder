import { BadgeCheck, MapPin, Clock, Star, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  distance: string;
  eta: string;
  rating: number;
  verified: boolean;
  avatar: string;
  available: boolean;
}

interface DoctorCardProps {
  doctor: Doctor;
  onNavigate?: () => void;
  className?: string;
}

export function DoctorCard({ doctor, onNavigate, className }: DoctorCardProps) {
  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-300 hover:shadow-medical",
      doctor.available ? "border-accent/50" : "border-border opacity-60",
      className
    )}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-muted">
              <img
                src={doctor.avatar}
                alt={doctor.name}
                className="w-full h-full object-cover"
              />
            </div>
            {doctor.available && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-accent rounded-full border-2 border-card flex items-center justify-center">
                <div className="w-2 h-2 bg-accent-foreground rounded-full" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-semibold text-foreground truncate">
                    {doctor.name}
                  </h3>
                  {doctor.verified && (
                    <BadgeCheck className="w-4 h-4 text-secondary flex-shrink-0" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
              </div>
              <div className="flex items-center gap-1 text-warning">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-medium">{doctor.rating}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-3 text-sm">
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{doctor.distance}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>ETA: {doctor.eta}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        {doctor.available && onNavigate && (
          <div className="mt-4 pt-4 border-t border-border">
            <Button
              onClick={onNavigate}
              className="w-full gradient-medical shadow-medical"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Navigate to Patient
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

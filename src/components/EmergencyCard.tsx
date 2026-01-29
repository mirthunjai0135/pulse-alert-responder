import { MapPin, Clock, User, Phone, Navigation, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Emergency {
  id: string;
  patientName: string;
  location: string;
  distance: string;
  timeAgo: string;
  description: string;
  status: "pending" | "accepted" | "in_progress" | "completed";
  priority: "high" | "medium" | "low";
}

interface EmergencyCardProps {
  emergency: Emergency;
  onAccept?: () => void;
  onDecline?: () => void;
  onNavigate?: () => void;
  className?: string;
}

export function EmergencyCard({
  emergency,
  onAccept,
  onDecline,
  onNavigate,
  className,
}: EmergencyCardProps) {
  const priorityColors = {
    high: "bg-primary text-primary-foreground",
    medium: "bg-warning text-primary-foreground",
    low: "bg-muted text-muted-foreground",
  };

  const statusColors = {
    pending: "bg-warning/10 text-warning border-warning/30",
    accepted: "bg-accent/10 text-accent border-accent/30",
    in_progress: "bg-secondary/10 text-secondary border-secondary/30",
    completed: "bg-muted text-muted-foreground border-border",
  };

  const statusLabels = {
    pending: "Awaiting Response",
    accepted: "Accepted",
    in_progress: "En Route",
    completed: "Completed",
  };

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-300",
        emergency.status === "pending" && "border-warning/50 shadow-lg animate-pulse-dot",
        className
      )}
    >
      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge className={priorityColors[emergency.priority]}>
              {emergency.priority.toUpperCase()}
            </Badge>
            <Badge variant="outline" className={statusColors[emergency.status]}>
              {statusLabels[emergency.status]}
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground">{emergency.timeAgo}</span>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-2">
        <div className="space-y-3">
          {/* Patient info */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{emergency.patientName}</h3>
              <p className="text-sm text-muted-foreground">{emergency.description}</p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="truncate">{emergency.location}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{emergency.distance}</span>
            </div>
          </div>

          {/* Actions */}
          {emergency.status === "pending" && (
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={onDecline}
              >
                <X className="w-4 h-4 mr-2" />
                Decline
              </Button>
              <Button
                className="flex-1 gradient-success"
                onClick={onAccept}
              >
                <Check className="w-4 h-4 mr-2" />
                Accept
              </Button>
            </div>
          )}

          {(emergency.status === "accepted" || emergency.status === "in_progress") && (
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1">
                <Phone className="w-4 h-4 mr-2" />
                Call Patient
              </Button>
              <Button
                className="flex-1 gradient-medical shadow-medical"
                onClick={onNavigate}
              >
                <Navigation className="w-4 h-4 mr-2" />
                Navigate
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { MapPin, Navigation, Locate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MapPlaceholderProps {
  showUserLocation?: boolean;
  showDoctors?: boolean;
  showRoute?: boolean;
  className?: string;
}

export function MapPlaceholder({
  showUserLocation = true,
  showDoctors = false,
  showRoute = false,
  className,
}: MapPlaceholderProps) {
  return (
    <div
      className={cn(
        "relative bg-muted rounded-xl overflow-hidden",
        className
      )}
    >
      {/* Map background pattern */}
      <div className="absolute inset-0 opacity-30">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-foreground/20"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Simulated map roads */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-0 right-0 h-2 bg-foreground/10" />
        <div className="absolute top-1/2 left-0 right-0 h-3 bg-foreground/15" />
        <div className="absolute top-3/4 left-0 right-0 h-2 bg-foreground/10" />
        <div className="absolute left-1/4 top-0 bottom-0 w-2 bg-foreground/10" />
        <div className="absolute left-1/2 top-0 bottom-0 w-3 bg-foreground/15" />
        <div className="absolute left-3/4 top-0 bottom-0 w-2 bg-foreground/10" />
      </div>

      {/* Route line */}
      {showRoute && (
        <div className="absolute top-1/2 left-1/4 right-1/3 h-1 bg-secondary rounded-full" />
      )}

      {/* User location marker */}
      {showUserLocation && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <div className="absolute -inset-8 bg-primary/20 rounded-full animate-pulse" />
            <div className="absolute -inset-4 bg-primary/30 rounded-full" />
            <div className="w-8 h-8 gradient-emergency rounded-full flex items-center justify-center shadow-emergency">
              <Locate className="w-4 h-4 text-primary-foreground" />
            </div>
          </div>
        </div>
      )}

      {/* Doctor markers */}
      {showDoctors && (
        <>
          <div className="absolute top-1/3 left-1/4">
            <div className="w-8 h-8 gradient-medical rounded-full flex items-center justify-center shadow-medical">
              <MapPin className="w-4 h-4 text-secondary-foreground" />
            </div>
          </div>
          <div className="absolute top-2/3 right-1/4">
            <div className="w-8 h-8 gradient-medical rounded-full flex items-center justify-center shadow-medical">
              <MapPin className="w-4 h-4 text-secondary-foreground" />
            </div>
          </div>
          <div className="absolute top-1/4 right-1/3">
            <div className="w-8 h-8 gradient-medical rounded-full flex items-center justify-center shadow-medical">
              <MapPin className="w-4 h-4 text-secondary-foreground" />
            </div>
          </div>
        </>
      )}

      {/* Map controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <Button size="icon" variant="secondary" className="shadow-md">
          <Navigation className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="secondary" className="shadow-md">
          <Locate className="w-4 h-4" />
        </Button>
      </div>

      {/* Location label */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-md">
        <p className="text-xs text-muted-foreground">Current Location</p>
        <p className="text-sm font-medium text-foreground">Central Park, NYC</p>
      </div>
    </div>
  );
}

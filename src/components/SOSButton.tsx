import { Phone, Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { emergencyService } from "@/services/emergency.service";
import { socketService } from "@/services/socket.service";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface SOSButtonProps {
  size?: "default" | "large";
  className?: string;
}

export function SOSButton({ size = "default", className }: SOSButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isCreatingEmergency, setIsCreatingEmergency] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const buttonSize = size === "large" ? "w-48 h-48" : "w-32 h-32";
  const iconSize = size === "large" ? "w-16 h-16" : "w-10 h-10";
  const textSize = size === "large" ? "text-3xl" : "text-xl";

  const createEmergency = async (useMockLocation = false) => {
    // Check if user is logged in
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to send an SOS alert",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

    setIsCreatingEmergency(true);

    try {
      let latitude = 0;
      let longitude = 0;
      let address = "Location detected";

      if (useMockLocation) {
        // Mock location near New York for demo
        latitude = 40.7128 + (Math.random() - 0.5) * 0.01;
        longitude = -74.0060 + (Math.random() - 0.5) * 0.01;
        address = "Demo Location (GPS Bypass)";
      } else {
        // Try getting real location with timeout
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            if (!navigator.geolocation) {
              reject(new Error("Geolocation is not supported"));
              return;
            }

            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 5000, // 5s timeout
              maximumAge: 0
            });
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        } catch (err) {
          console.warn("GPS failed, using mock location for demo");
          // Fallback to mock location if GPS fails
          latitude = 40.7128 + (Math.random() - 0.5) * 0.01;
          longitude = -74.0060 + (Math.random() - 0.5) * 0.01;
          address = "Approximate Location (GPS Failed)";
        }
      }

      // Create emergency via API
      const result = await emergencyService.createEmergency({
        patientName: "Emergency User",
        description: "Emergency SOS - Immediate help needed",
        latitude,
        longitude,
        address,
        priority: "high",
        emergencyType: "medical"
      });

      toast({
        title: "🚨 Emergency Created!",
        description: `Notifying ${result.nearbyDoctorsCount} nearby doctors...`,
      });

      // Connect to socket and join emergency room
      socketService.connect();
      socketService.joinEmergency(result.emergency._id);

      // Navigate to emergency tracking page
      navigate(`/emergency-active?id=${result.emergency._id}`);

    } catch (error: any) {
      console.error("Emergency creation error:", error);
      toast({
        title: "Error",
        description: "Failed to create emergency. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingEmergency(false);
    }
  };

  const handleMouseDown = () => {
    if (isCreatingEmergency) return;

    setIsPressed(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 4; // Faster progress for demo (25 ticks = 750ms)
      setHoldProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsPressed(false);
        setHoldProgress(0);
        createEmergency();
      }
    }, 30);

    const handleMouseUp = () => {
      clearInterval(interval);
      if (progress < 100 && progress > 0) {
        toast({
          title: "Hold Button",
          description: "Please hold the button to activate SOS",
        });
      }
      setIsPressed(false);
      setHoldProgress(0);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchend", handleMouseUp);
    };

    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchend", handleMouseUp);
  };

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {/* Outer pulse rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={cn(
            "absolute rounded-full bg-primary/20",
            buttonSize,
            isPressed && "animate-pulse-ring"
          )}
        />
        <div
          className={cn(
            "absolute rounded-full bg-primary/10",
            size === "large" ? "w-56 h-56" : "w-40 h-40",
            isPressed && "animate-pulse-ring"
          )}
          style={{ animationDelay: "0.3s" }}
        />
        <div
          className={cn(
            "absolute rounded-full bg-primary/5",
            size === "large" ? "w-64 h-64" : "w-48 h-48",
            isPressed && "animate-pulse-ring"
          )}
          style={{ animationDelay: "0.6s" }}
        />
      </div>

      {/* Main button */}
      <button
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        disabled={isCreatingEmergency}
        className={cn(
          "relative rounded-full gradient-emergency shadow-emergency flex flex-col items-center justify-center gap-2 transition-all duration-200 select-none",
          buttonSize,
          isPressed ? "scale-95" : "hover:scale-105 active:scale-95",
          isCreatingEmergency && "opacity-80 cursor-wait",
          "focus:outline-none focus:ring-4 focus:ring-primary/30"
        )}
        style={{
          background: isPressed
            ? `conic-gradient(from 0deg, hsl(var(--emergency)) ${holdProgress}%, hsl(var(--emergency) / 0.6) ${holdProgress}%)`
            : undefined,
        }}
      >
        {isCreatingEmergency ? (
          <>
            <Loader2 className={cn(iconSize, "text-primary-foreground animate-spin")} />
            <span className={cn("text-sm", "font-bold text-primary-foreground")}>
              Sending...
            </span>
          </>
        ) : (
          <>
            <Phone className={cn(iconSize, "text-primary-foreground")} />
            <span className={cn(textSize, "font-bold text-primary-foreground")}>
              SOS
            </span>
          </>
        )}

        {/* Progress overlay */}
        {isPressed && (
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <div
              className="absolute inset-0 bg-primary-foreground/20"
              style={{
                clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin((holdProgress / 100) * 2 * Math.PI)}% ${50 - 50 * Math.cos((holdProgress / 100) * 2 * Math.PI)}%, 50% 50%)`,
              }}
            />
          </div>
        )}
      </button>

      {/* Instructions */}
      <p className="absolute -bottom-12 text-sm text-muted-foreground text-center animate-pulse">
        {isCreatingEmergency
          ? "Notifying doctors..."
          : isPressed
            ? "Keep holding..."
            : "Hold to activate SOS"
        }
      </p>
    </div>
  );
}

import { Phone } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface SOSButtonProps {
  size?: "default" | "large";
  className?: string;
}

export function SOSButton({ size = "default", className }: SOSButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const navigate = useNavigate();

  const buttonSize = size === "large" ? "w-48 h-48" : "w-32 h-32";
  const iconSize = size === "large" ? "w-16 h-16" : "w-10 h-10";
  const textSize = size === "large" ? "text-3xl" : "text-xl";

  const handleMouseDown = () => {
    setIsPressed(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setHoldProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        navigate("/emergency-active");
      }
    }, 30);

    const handleMouseUp = () => {
      clearInterval(interval);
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
        className={cn(
          "relative rounded-full gradient-emergency shadow-emergency flex flex-col items-center justify-center gap-2 transition-all duration-200 select-none",
          buttonSize,
          isPressed ? "scale-95" : "hover:scale-105 active:scale-95",
          "focus:outline-none focus:ring-4 focus:ring-primary/30"
        )}
        style={{
          background: isPressed
            ? `conic-gradient(from 0deg, hsl(var(--emergency)) ${holdProgress}%, hsl(var(--emergency) / 0.6) ${holdProgress}%)`
            : undefined,
        }}
      >
        <Phone className={cn(iconSize, "text-primary-foreground")} />
        <span className={cn(textSize, "font-bold text-primary-foreground")}>
          SOS
        </span>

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
      <p className="absolute -bottom-12 text-sm text-muted-foreground text-center">
        {isPressed ? "Keep holding..." : "Hold to activate SOS"}
      </p>
    </div>
  );
}

import { useState, useEffect } from "react";
import {
  Phone,
  MapPin,
  Clock,
  User,
  Ambulance,
  X,
  CheckCircle,
  Navigation,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { DoctorCard } from "@/components/DoctorCard";

const mockDoctors = [
  {
    id: "1",
    name: "Dr. Sarah Chen",
    specialty: "Emergency Medicine",
    distance: "0.3 km",
    eta: "2 min",
    rating: 4.9,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face",
    available: true,
  },
  {
    id: "2",
    name: "Dr. Michael Roberts",
    specialty: "General Practitioner",
    distance: "0.8 km",
    eta: "5 min",
    rating: 4.7,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face",
    available: true,
  },
  {
    id: "3",
    name: "Dr. Emily Watson",
    specialty: "Cardiologist",
    distance: "1.2 km",
    eta: "8 min",
    rating: 4.8,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&h=200&fit=crop&crop=face",
    available: false,
  },
];

type EmergencyStatus = "searching" | "doctor_found" | "doctor_arriving" | "help_arrived";

export default function EmergencyActive() {
  const [status, setStatus] = useState<EmergencyStatus>("searching");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [acceptedDoctor, setAcceptedDoctor] = useState<typeof mockDoctors[0] | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    // Simulate doctor acceptance after 5 seconds
    const doctorTimer = setTimeout(() => {
      setStatus("doctor_found");
      setAcceptedDoctor(mockDoctors[0]);
    }, 5000);

    return () => {
      clearInterval(timer);
      clearTimeout(doctorTimer);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleCancel = () => {
    if (confirm("Are you sure you want to cancel the emergency request?")) {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Emergency Header */}
      <header className="fixed top-0 left-0 right-0 z-50 gradient-emergency">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-primary-foreground rounded-full animate-pulse" />
              <span className="font-bold text-primary-foreground">
                EMERGENCY ACTIVE
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-primary-foreground">
                <Clock className="w-4 h-4" />
                <span className="font-mono text-lg">{formatTime(elapsedTime)}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary-foreground/20"
                onClick={handleCancel}
              >
                <X className="w-4 h-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Map Section */}
            <div className="lg:col-span-2 space-y-4">
              <MapPlaceholder
                showUserLocation
                showDoctors={status !== "searching"}
                showRoute={status === "doctor_arriving"}
                className="h-[400px] lg:h-[500px]"
              />

              {/* Status Card */}
              <Card className="border-primary/30">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {status === "searching" && (
                      <>
                        <div className="w-12 h-12 rounded-full gradient-emergency flex items-center justify-center animate-pulse-dot">
                          <Phone className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">
                            Searching for nearby doctors...
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Alerting medical professionals within 2km radius
                          </p>
                        </div>
                      </>
                    )}

                    {status === "doctor_found" && acceptedDoctor && (
                      <>
                        <div className="w-12 h-12 rounded-full gradient-success flex items-center justify-center">
                          <CheckCircle className="w-6 h-6 text-accent-foreground" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">
                            {acceptedDoctor.name} is on the way!
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            ETA: {acceptedDoctor.eta} • {acceptedDoctor.distance} away
                          </p>
                        </div>
                        <Button className="gradient-medical shadow-medical">
                          <Phone className="w-4 h-4 mr-2" />
                          Call Doctor
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Ambulance Status */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center">
                      <Ambulance className="w-6 h-6 text-warning" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">
                          Ambulance Dispatched
                        </h3>
                        <Badge variant="outline" className="text-warning border-warning/30">
                          En Route
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        ETA: 12 minutes • License: AMB-2847
                      </p>
                    </div>
                    <Button variant="outline">
                      <Phone className="w-4 h-4 mr-2" />
                      Call
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Your Location */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    Your Location
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p className="text-foreground">Central Park West</p>
                    <p className="text-muted-foreground">
                      New York, NY 10024
                    </p>
                    <p className="text-xs text-muted-foreground">
                      GPS: 40.7829° N, 73.9654° W
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Nearby Doctors */}
              <div>
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-secondary" />
                  Nearby Doctors ({mockDoctors.length})
                </h3>
                <div className="space-y-3">
                  {mockDoctors.map((doctor) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      onNavigate={() => {}}
                    />
                  ))}
                </div>
              </div>

              {/* Emergency Tips */}
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-3">
                    While Waiting
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      Stay calm and remain in a safe location
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      Keep your phone charged and nearby
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      If possible, have someone meet the responders
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      Prepare any relevant medical information
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

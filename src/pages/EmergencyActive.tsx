import { useState, useEffect } from "react";
import {
  Phone,
  MapPin,
  Clock,
  User,
  Ambulance,
  X,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmergencyMap } from "@/components/EmergencyMap";
import { DoctorCard } from "@/components/DoctorCard";
import { useToast } from "@/hooks/use-toast";
import { emergencyService, doctorService, socketService, Emergency, NearbyDoctor } from "@/services";

type EmergencyStatus = "searching" | "doctor_found" | "doctor_arriving" | "help_arrived";

export default function EmergencyActive() {
  const [status, setStatus] = useState<EmergencyStatus>("searching");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [emergency, setEmergency] = useState<Emergency | null>(null);
  const [nearbyDoctors, setNearbyDoctors] = useState<NearbyDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const emergencyId = searchParams.get('id');

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch emergency data
  useEffect(() => {
    if (emergencyId) {
      fetchEmergency();
      setupSocketListeners();
    } else {
      // No emergency ID, redirect to home
      navigate('/');
    }

    return () => {
      if (emergencyId) {
        socketService.leaveEmergency(emergencyId);
      }
      socketService.off('emergency:accepted');
      socketService.off('emergency:statusUpdated');
      socketService.off('emergency:cancelled');
    };
  }, [emergencyId]);

  const fetchEmergency = async () => {
    if (!emergencyId) return;

    try {
      setIsLoading(true);
      const data = await emergencyService.getEmergency(emergencyId);
      setEmergency(data);

      // Update status based on emergency state
      if (data.status === 'accepted' || data.status === 'in_progress') {
        setStatus('doctor_found');
      } else if (data.status === 'completed') {
        setStatus('help_arrived');
      } else {
        setStatus('searching');
      }

      // Fetch nearby doctors
      if (data.location?.coordinates) {
        const [lng, lat] = data.location.coordinates;
        const doctors = await doctorService.getNearbyDoctors(lat, lng);
        setNearbyDoctors(doctors);
      }

      // Join socket room
      socketService.connect();
      socketService.joinEmergency(emergencyId);

    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load emergency details",
        variant: "destructive",
      });
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const setupSocketListeners = () => {
    socketService.onEmergencyAccepted((data) => {
      if (data.emergencyId === emergencyId) {
        setStatus('doctor_found');
        toast({
          title: "🎉 Doctor Accepted!",
          description: `${data.doctor.name} is on the way!`,
        });
        fetchEmergency();
      }
    });

    socketService.onStatusUpdated((data) => {
      if (data.emergencyId === emergencyId) {
        fetchEmergency();
      }
    });

    socketService.onEmergencyCancelled((data) => {
      if (data.emergencyId === emergencyId) {
        toast({
          title: "Emergency Cancelled",
          description: "The emergency has been cancelled",
        });
        navigate('/');
      }
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleCancel = async () => {
    if (!emergencyId) return;

    if (confirm("Are you sure you want to cancel the emergency request?")) {
      setIsCancelling(true);
      try {
        await emergencyService.cancelEmergency(emergencyId, "Cancelled by user");
        toast({
          title: "Emergency Cancelled",
          description: "Your emergency request has been cancelled",
        });
        navigate("/");
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to cancel emergency",
          variant: "destructive",
        });
      } finally {
        setIsCancelling(false);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading emergency details...</p>
        </div>
      </div>
    );
  }

  const assignedDoctor = emergency?.assignedDoctor;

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
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <X className="w-4 h-4 mr-1" />
                )}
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
              <EmergencyMap
                emergencyLocation={emergency?.location?.coordinates ? {
                  lat: emergency.location.coordinates[1],
                  lng: emergency.location.coordinates[0],
                  address: emergency.location.address
                } : undefined}
                doctorLocations={assignedDoctor ? [{
                  id: assignedDoctor._id || assignedDoctor.id || 'doc',
                  lat: assignedDoctor.doctorProfile?.location?.coordinates?.[1] || 40.715,
                  lng: assignedDoctor.doctorProfile?.location?.coordinates?.[0] || -74.01,
                  name: `Dr. ${assignedDoctor.firstName} ${assignedDoctor.lastName}`,
                  specialty: assignedDoctor.doctorProfile?.specialty
                }] : []}
                height="400px"
                className="lg:h-[500px]"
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
                            Alerting {nearbyDoctors.length} medical professionals within 2km radius
                          </p>
                        </div>
                      </>
                    )}

                    {status === "doctor_found" && assignedDoctor && (
                      <>
                        <div className="w-12 h-12 rounded-full gradient-success flex items-center justify-center">
                          <CheckCircle className="w-6 h-6 text-accent-foreground" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">
                            Dr. {assignedDoctor.firstName} {assignedDoctor.lastName} is on the way!
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            ETA: 5 min • {assignedDoctor.doctorProfile?.specialty}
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
              {emergency?.ambulance?.dispatched && (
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
                            {emergency.ambulance.status === 'dispatched' ? 'En Route' : emergency.ambulance.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          ETA: {emergency.ambulance.eta || 12} minutes • License: {emergency.ambulance.vehicleId}
                        </p>
                      </div>
                      <Button variant="outline">
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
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
                    <p className="text-foreground">
                      {emergency?.location?.address || 'Location detected'}
                    </p>
                    {emergency?.location?.landmark && (
                      <p className="text-muted-foreground">
                        Near: {emergency.location.landmark}
                      </p>
                    )}
                    {emergency?.location?.coordinates && (
                      <p className="text-xs text-muted-foreground">
                        GPS: {emergency.location.coordinates[1].toFixed(4)}° N, {Math.abs(emergency.location.coordinates[0]).toFixed(4)}° W
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Nearby Doctors */}
              <div>
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-secondary" />
                  Nearby Doctors ({nearbyDoctors.length})
                </h3>
                <div className="space-y-3">
                  {nearbyDoctors.length > 0 ? (
                    nearbyDoctors.slice(0, 5).map((doctor) => (
                      <DoctorCard
                        key={doctor.id || doctor._id}
                        doctor={{
                          id: doctor.id || doctor._id || '',
                          name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
                          specialty: doctor.doctorProfile?.specialty || 'Doctor',
                          distance: doctor.distance,
                          eta: doctor.eta,
                          rating: doctor.doctorProfile?.rating || 5,
                          verified: doctor.doctorProfile?.isVerified || false,
                          avatar: doctor.avatar || '',
                          available: doctor.doctorProfile?.isAvailable || false,
                        }}
                        onNavigate={() => { }}
                      />
                    ))
                  ) : (
                    <Card>
                      <CardContent className="p-4 text-center text-muted-foreground">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                        Searching for nearby doctors...
                      </CardContent>
                    </Card>
                  )}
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

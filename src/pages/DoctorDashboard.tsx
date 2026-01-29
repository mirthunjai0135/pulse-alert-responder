import { useState, useEffect } from "react";
import {
  Bell,
  MapPin,
  Clock,
  CheckCircle,
  User,
  Settings,
  LogOut,
  Activity,
  BadgeCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { EmergencyCard } from "@/components/EmergencyCard";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { emergencyService, doctorService, socketService, Emergency } from "@/services";

export default function DoctorDashboard() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);

  const { user, logout, updateUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Initialize availability from user profile
  useEffect(() => {
    if (user?.doctorProfile) {
      setIsAvailable(user.doctorProfile.isAvailable);
    }
  }, [user]);

  // Fetch emergencies
  useEffect(() => {
    fetchEmergencies();

    // Set up socket listeners
    socketService.onNewEmergency((data) => {
      toast({
        title: "🚨 New Emergency Alert!",
        description: data.description,
      });
      fetchEmergencies();
    });

    socketService.onEmergencyTaken((data) => {
      setEmergencies(prev => prev.filter(e => e._id !== data.emergencyId));
    });

    socketService.onStatusUpdated(() => {
      fetchEmergencies();
    });

    return () => {
      socketService.off('emergency:new');
      socketService.off('emergency:taken');
      socketService.off('emergency:statusUpdated');
    };
  }, []);

  const fetchEmergencies = async () => {
    try {
      setIsLoading(true);
      const response = await emergencyService.getEmergencies();
      setEmergencies(response.data);
    } catch (error: any) {
      console.error('Error fetching emergencies:', error);
      toast({
        title: "Error",
        description: "Failed to fetch emergencies",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvailabilityChange = async (available: boolean) => {
    setIsUpdatingAvailability(true);
    try {
      const updatedUser = await doctorService.updateAvailability(available);
      setIsAvailable(available);

      // Update socket status
      if (available) {
        socketService.goOnline();
      } else {
        socketService.goOffline();
      }

      if (user) {
        updateUser({
          ...user,
          doctorProfile: {
            ...user.doctorProfile!,
            isAvailable: available
          }
        });
      }

      toast({
        title: available ? "You're Online" : "You're Offline",
        description: available
          ? "You will now receive emergency alerts"
          : "You will not receive emergency alerts",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update availability",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  const handleAccept = async (id: string) => {
    try {
      await emergencyService.acceptEmergency(id);
      toast({
        title: "Emergency Accepted",
        description: "Navigate to the patient's location",
      });
      fetchEmergencies();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to accept emergency",
        variant: "destructive",
      });
    }
  };

  const handleDecline = async (id: string) => {
    try {
      await emergencyService.declineEmergency(id);
      setEmergencies(prev => prev.filter(e => e._id !== id));
      toast({
        title: "Emergency Declined",
        description: "The request has been passed to other doctors",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to decline emergency",
        variant: "destructive",
      });
    }
  };

  const handleUpdateStatus = async (id: string, status: 'in_progress' | 'completed') => {
    try {
      await emergencyService.updateStatus(id, status);
      toast({
        title: "Status Updated",
        description: `Emergency marked as ${status.replace('_', ' ')}`,
      });
      fetchEmergencies();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Categorize emergencies
  const pendingEmergencies = emergencies.filter(e => e.status === 'pending' || e.status === 'searching');
  const activeEmergencies = emergencies.filter(e => e.status === 'accepted' || e.status === 'in_progress');
  const completedEmergencies = emergencies.filter(e => e.status === 'completed').slice(0, 5);

  // Get stats from user profile
  const stats = user?.doctorProfile?.stats || {
    emergenciesResponded: 0,
    avgResponseTime: 0,
    successRate: 100,
    patientsHelped: 0
  };

  const doctorStats = [
    { icon: Activity, label: "Emergencies Responded", value: stats.emergenciesResponded, variant: "emergency" as const },
    { icon: Clock, label: "Avg Response Time", value: `${stats.avgResponseTime} min`, variant: "medical" as const },
    { icon: CheckCircle, label: "Success Rate", value: `${stats.successRate}%`, variant: "success" as const },
    { icon: User, label: "Patients Helped", value: stats.patientsHelped, variant: "default" as const },
  ];

  // Map emergency to card format
  const mapEmergencyToCard = (emergency: Emergency) => ({
    id: emergency._id,
    patientName: emergency.patientInfo.name,
    location: emergency.location.address || 'Location pending...',
    distance: '~2 km',
    timeAgo: getTimeAgo(emergency.createdAt),
    description: emergency.description,
    status: emergency.status as any,
    priority: emergency.priority as any,
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-muted">
                  <img
                    src={user?.avatar || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face"}
                    alt="Doctor"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold text-foreground">
                      Dr. {user?.firstName} {user?.lastName}
                    </h1>
                    {user?.doctorProfile?.isVerified && (
                      <BadgeCheck className="w-5 h-5 text-secondary" />
                    )}
                  </div>
                  <p className="text-muted-foreground">
                    {user?.doctorProfile?.specialty || 'Medical Professional'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
                  <span className="text-sm text-muted-foreground">Availability</span>
                  <Switch
                    checked={isAvailable}
                    onCheckedChange={handleAvailabilityChange}
                    disabled={isUpdatingAvailability}
                  />
                  <Badge
                    className={
                      isAvailable
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {isUpdatingAvailability ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      isAvailable ? "Online" : "Offline"
                    )}
                  </Badge>
                </div>
                <Button variant="outline" size="icon">
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {doctorStats.map((stat, index) => (
              <StatsCard
                key={index}
                icon={stat.icon}
                label={stat.label}
                value={stat.value}
                variant={stat.variant}
              />
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Emergency Requests */}
            <div className="lg:col-span-2 space-y-6">
              {/* Refresh Button */}
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchEmergencies}
                  disabled={isLoading}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>

              {isLoading ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
                    <p className="text-muted-foreground">Loading emergencies...</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Pending Alerts */}
                  {pendingEmergencies.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Bell className="w-5 h-5 text-primary animate-pulse" />
                        <h2 className="text-lg font-semibold text-foreground">
                          New Emergency Requests
                        </h2>
                        <Badge className="gradient-emergency">{pendingEmergencies.length}</Badge>
                      </div>
                      <div className="space-y-4">
                        {pendingEmergencies.map((emergency) => (
                          <EmergencyCard
                            key={emergency._id}
                            emergency={mapEmergencyToCard(emergency)}
                            onAccept={() => handleAccept(emergency._id)}
                            onDecline={() => handleDecline(emergency._id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Active Cases */}
                  {activeEmergencies.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Activity className="w-5 h-5 text-secondary" />
                        <h2 className="text-lg font-semibold text-foreground">
                          Active Cases
                        </h2>
                        <Badge variant="secondary">{activeEmergencies.length}</Badge>
                      </div>
                      <div className="space-y-4">
                        {activeEmergencies.map((emergency) => (
                          <EmergencyCard
                            key={emergency._id}
                            emergency={mapEmergencyToCard(emergency)}
                            onNavigate={() => handleUpdateStatus(emergency._id, 'in_progress')}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Completed Cases */}
                  {completedEmergencies.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="w-5 h-5 text-accent" />
                        <h2 className="text-lg font-semibold text-foreground">
                          Recent History
                        </h2>
                      </div>
                      <div className="space-y-4">
                        {completedEmergencies.map((emergency) => (
                          <EmergencyCard
                            key={emergency._id}
                            emergency={mapEmergencyToCard(emergency)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {emergencies.length === 0 && (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                          <Bell className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                          No active emergencies
                        </h3>
                        <p className="text-muted-foreground">
                          You'll be notified when there's an emergency nearby
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Coverage Area Map */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    Your Coverage Area
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <MapPlaceholder showUserLocation className="h-48" />
                  <div className="mt-3 text-sm text-muted-foreground">
                    Responding to emergencies within {user?.doctorProfile?.coverageRadius || 2}km radius
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <User className="w-4 h-4 mr-2" />
                    Update Profile
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <MapPin className="w-4 h-4 mr-2" />
                    Change Location
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="w-4 h-4 mr-2" />
                    Notification Settings
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-destructive hover:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </CardContent>
              </Card>

              {/* Verification Status */}
              <Card className={user?.doctorProfile?.isVerified
                ? "bg-secondary/5 border-secondary/20"
                : "bg-yellow-500/5 border-yellow-500/20"
              }>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user?.doctorProfile?.isVerified ? 'gradient-medical' : 'bg-yellow-500/20'
                      }`}>
                      <BadgeCheck className={`w-6 h-6 ${user?.doctorProfile?.isVerified
                          ? 'text-secondary-foreground'
                          : 'text-yellow-600'
                        }`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {user?.doctorProfile?.isVerified ? 'Verified Doctor' : 'Pending Verification'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        License: {user?.doctorProfile?.licenseNumber || 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Helper function to calculate time ago
function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return `${seconds} sec ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
}

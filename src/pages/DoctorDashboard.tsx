import { useState } from "react";
import {
  Bell,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Settings,
  LogOut,
  Activity,
  BadgeCheck,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { EmergencyCard } from "@/components/EmergencyCard";
import { MapPlaceholder } from "@/components/MapPlaceholder";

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

const mockEmergencies: Emergency[] = [
  {
    id: "1",
    patientName: "John Doe",
    location: "245 Park Avenue, NYC",
    distance: "0.5 km",
    timeAgo: "2 min ago",
    description: "Chest pain, difficulty breathing",
    status: "pending",
    priority: "high",
  },
  {
    id: "2",
    patientName: "Sarah Miller",
    location: "Central Park West",
    distance: "1.2 km",
    timeAgo: "5 min ago",
    description: "Severe allergic reaction",
    status: "accepted",
    priority: "high",
  },
  {
    id: "3",
    patientName: "Mike Johnson",
    location: "Times Square",
    distance: "2.0 km",
    timeAgo: "15 min ago",
    description: "Minor injury, bleeding",
    status: "completed",
    priority: "medium",
  },
];

const doctorStats = [
  { icon: Activity, label: "Emergencies Responded", value: 47, variant: "emergency" as const },
  { icon: Clock, label: "Avg Response Time", value: "3.5 min", variant: "medical" as const },
  { icon: CheckCircle, label: "Success Rate", value: "98%", variant: "success" as const },
  { icon: User, label: "Patients Helped", value: 156, variant: "default" as const },
];

export default function DoctorDashboard() {
  const [isAvailable, setIsAvailable] = useState(true);
  const [emergencies, setEmergencies] = useState(mockEmergencies);

  const handleAccept = (id: string) => {
    setEmergencies((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "accepted" as const } : e))
    );
  };

  const handleDecline = (id: string) => {
    setEmergencies((prev) => prev.filter((e) => e.id !== id));
  };

  const pendingCount = emergencies.filter((e) => e.status === "pending").length;
  const activeCount = emergencies.filter((e) => e.status === "accepted" || e.status === "in_progress").length;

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
                    src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face"
                    alt="Doctor"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold text-foreground">
                      Dr. Michael Roberts
                    </h1>
                    <BadgeCheck className="w-5 h-5 text-secondary" />
                  </div>
                  <p className="text-muted-foreground">Emergency Medicine Specialist</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
                  <span className="text-sm text-muted-foreground">Availability</span>
                  <Switch
                    checked={isAvailable}
                    onCheckedChange={setIsAvailable}
                  />
                  <Badge
                    className={
                      isAvailable
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {isAvailable ? "Online" : "Offline"}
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
              {/* Pending Alerts */}
              {pendingCount > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Bell className="w-5 h-5 text-primary animate-pulse" />
                    <h2 className="text-lg font-semibold text-foreground">
                      New Emergency Requests
                    </h2>
                    <Badge className="gradient-emergency">{pendingCount}</Badge>
                  </div>
                  <div className="space-y-4">
                    {emergencies
                      .filter((e) => e.status === "pending")
                      .map((emergency) => (
                        <EmergencyCard
                          key={emergency.id}
                          emergency={emergency}
                          onAccept={() => handleAccept(emergency.id)}
                          onDecline={() => handleDecline(emergency.id)}
                        />
                      ))}
                  </div>
                </div>
              )}

              {/* Active Cases */}
              {activeCount > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-secondary" />
                    <h2 className="text-lg font-semibold text-foreground">
                      Active Cases
                    </h2>
                    <Badge variant="secondary">{activeCount}</Badge>
                  </div>
                  <div className="space-y-4">
                    {emergencies
                      .filter((e) => e.status === "accepted" || e.status === "in_progress")
                      .map((emergency) => (
                        <EmergencyCard
                          key={emergency.id}
                          emergency={emergency}
                          onNavigate={() => {}}
                        />
                      ))}
                  </div>
                </div>
              )}

              {/* Completed Cases */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-accent" />
                  <h2 className="text-lg font-semibold text-foreground">
                    Recent History
                  </h2>
                </div>
                <div className="space-y-4">
                  {emergencies
                    .filter((e) => e.status === "completed")
                    .map((emergency) => (
                      <EmergencyCard key={emergency.id} emergency={emergency} />
                    ))}
                </div>
              </div>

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
                    Responding to emergencies within 2km radius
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
                  <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </CardContent>
              </Card>

              {/* Verification Status */}
              <Card className="bg-secondary/5 border-secondary/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full gradient-medical flex items-center justify-center">
                      <BadgeCheck className="w-6 h-6 text-secondary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Verified Doctor</h3>
                      <p className="text-sm text-muted-foreground">
                        License: MD-2024-8847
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

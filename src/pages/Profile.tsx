import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Shield,
    Activity,
    Clock,
    Star,
    Award,
    Heart,
    CheckCircle,
    ArrowLeft,
    Edit,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";

export default function Profile() {
    const { user, isLoading } = useAuth();
    const [emergencyCount, setEmergencyCount] = useState(0);

    useEffect(() => {
        // Simulated emergency count - in real app would fetch from API
        if (user?.role === 'doctor') {
            setEmergencyCount(user.doctorProfile?.stats?.emergenciesResponded || 0);
        }
    }, [user]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-background">
                <Header />
                <div className="container mx-auto px-4 pt-24 text-center">
                    <h1 className="text-2xl font-bold mb-4">Please login to view your profile</h1>
                    <Button asChild>
                        <Link to="/login">Go to Login</Link>
                    </Button>
                </div>
            </div>
        );
    }

    const isDoctor = user.role === 'doctor';
    const doctorProfile = user.doctorProfile;

    const userStats = isDoctor
        ? [
            {
                icon: Activity,
                label: "Emergencies Responded",
                value: doctorProfile?.stats?.emergenciesResponded || 0,
                color: "text-primary",
            },
            {
                icon: Clock,
                label: "Avg Response Time",
                value: `${doctorProfile?.stats?.avgResponseTime || 0} min`,
                color: "text-blue-500",
            },
            {
                icon: CheckCircle,
                label: "Success Rate",
                value: `${doctorProfile?.stats?.successRate || 0}%`,
                color: "text-green-500",
            },
            {
                icon: Heart,
                label: "Patients Helped",
                value: doctorProfile?.stats?.patientsHelped || 0,
                color: "text-pink-500",
            },
        ]
        : [
            {
                icon: Activity,
                label: "Emergencies Created",
                value: emergencyCount,
                color: "text-primary",
            },
            {
                icon: Shield,
                label: "Account Status",
                value: "Active",
                color: "text-green-500",
            },
        ];

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="container mx-auto px-4 pt-24 pb-12">
                {/* Back Button */}
                <Link
                    to={isDoctor ? "/doctor-dashboard" : "/"}
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to {isDoctor ? "Dashboard" : "Home"}
                </Link>

                {/* Profile Header */}
                <div className="relative mb-8">
                    <div className="h-32 bg-gradient-to-r from-primary/20 via-primary/10 to-secondary/20 rounded-2xl" />
                    <div className="absolute -bottom-12 left-8 flex items-end gap-6">
                        <div className="w-24 h-24 rounded-2xl bg-card border-4 border-background shadow-lg flex items-center justify-center overflow-hidden">
                            {user.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt={user.firstName}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full gradient-emergency flex items-center justify-center">
                                    <span className="text-3xl font-bold text-white">
                                        {user.firstName?.charAt(0)}
                                        {user.lastName?.charAt(0)}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="mb-2">
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold text-foreground">
                                    {user.firstName} {user.lastName}
                                </h1>
                                {isDoctor && doctorProfile?.isVerified && (
                                    <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                                        <Shield className="w-3 h-3 mr-1" />
                                        Verified
                                    </Badge>
                                )}
                            </div>
                            <p className="text-muted-foreground">
                                {isDoctor ? doctorProfile?.specialty : "PulseAlert User"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - User Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Contact Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="w-5 h-5" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Mail className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Email</p>
                                        <p className="font-medium">{user.email}</p>
                                    </div>
                                </div>

                                {user.phone && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                            <Phone className="w-5 h-5 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Phone</p>
                                            <p className="font-medium">{user.phone}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                                        <Calendar className="w-5 h-5 text-green-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Member Since</p>
                                        <p className="font-medium">
                                            {new Date(user.createdAt || Date.now()).toLocaleDateString("en-US", {
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                                        <Shield className="w-5 h-5 text-purple-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Role</p>
                                        <p className="font-medium capitalize">{user.role}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Doctor-specific info */}
                        {isDoctor && doctorProfile && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Award className="w-5 h-5" />
                                        Professional Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Hospital</p>
                                        <p className="font-medium">{doctorProfile.hospital}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">License Number</p>
                                        <p className="font-medium">{doctorProfile.licenseNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Experience</p>
                                        <p className="font-medium">{doctorProfile.experience} years</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Coverage Radius</p>
                                        <p className="font-medium">{doctorProfile.coverageRadius} km</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                        <span className="font-bold">{doctorProfile.rating?.toFixed(1)}</span>
                                        <span className="text-muted-foreground">
                                            ({doctorProfile.totalRatings} reviews)
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Right Column - Stats */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {userStats.map((stat, index) => (
                                <Card key={index} className="text-center">
                                    <CardContent className="pt-6">
                                        <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                                        <p className="text-2xl font-bold">{stat.value}</p>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {isDoctor ? (
                                    <>
                                        <Button
                                            variant="outline"
                                            className="justify-start gap-3 h-auto py-4"
                                            asChild
                                        >
                                            <Link to="/doctor-dashboard">
                                                <Activity className="w-5 h-5 text-primary" />
                                                <div className="text-left">
                                                    <p className="font-medium">Go to Dashboard</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        View emergencies & respond
                                                    </p>
                                                </div>
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="justify-start gap-3 h-auto py-4"
                                        >
                                            <Edit className="w-5 h-5 text-blue-500" />
                                            <div className="text-left">
                                                <p className="font-medium">Edit Profile</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Update your information
                                                </p>
                                            </div>
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button
                                            variant="outline"
                                            className="justify-start gap-3 h-auto py-4"
                                            asChild
                                        >
                                            <Link to="/">
                                                <Heart className="w-5 h-5 text-primary" />
                                                <div className="text-left">
                                                    <p className="font-medium">Emergency SOS</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Request immediate help
                                                    </p>
                                                </div>
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="justify-start gap-3 h-auto py-4"
                                        >
                                            <Edit className="w-5 h-5 text-blue-500" />
                                            <div className="text-left">
                                                <p className="font-medium">Edit Profile</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Update your information
                                                </p>
                                            </div>
                                        </Button>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Account Status */}
                        <Card className="border-green-500/20 bg-green-500/5">
                            <CardContent className="flex items-center gap-4 py-6">
                                <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                                    <CheckCircle className="w-6 h-6 text-green-500" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-green-600">Account Active</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Your account is in good standing and fully operational
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}

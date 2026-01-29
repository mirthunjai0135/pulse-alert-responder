import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in Leaflet with webpack/vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom emergency marker icon
const emergencyIcon = L.divIcon({
    className: 'emergency-marker',
    html: `<div style="
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    width: 40px;
    height: 40px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
  ">
    <span style="transform: rotate(45deg); font-size: 18px;">🆘</span>
  </div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
});

// Doctor marker icon
const doctorIcon = L.divIcon({
    className: 'doctor-marker',
    html: `<div style="
    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
  ">
    <span style="font-size: 16px;">👨‍⚕️</span>
  </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
});

interface MapProps {
    center?: [number, number];
    zoom?: number;
    emergencyLocation?: { lat: number; lng: number; address?: string };
    doctorLocations?: Array<{ id: string; lat: number; lng: number; name: string; specialty?: string }>;
    showUserLocation?: boolean;
    height?: string;
    className?: string;
}

export function EmergencyMap({
    center = [40.7128, -74.006], // Default: New York
    zoom = 14,
    emergencyLocation,
    doctorLocations = [],
    showUserLocation = true,
    height = '400px',
    className = '',
}: MapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markersRef = useRef<L.Marker[]>([]);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        // Initialize map
        const map = L.map(mapRef.current).setView(center, zoom);
        mapInstanceRef.current = map;

        // Add OpenStreetMap tiles
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
        }).addTo(map);

        // Get user's current location
        if (showUserLocation && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;

                    // Add user location marker
                    const userMarker = L.marker([latitude, longitude], {
                        icon: L.divIcon({
                            className: 'user-marker',
                            html: `<div style="
                background: #22c55e;
                width: 16px;
                height: 16px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 0 0 2px #22c55e, 0 4px 8px rgba(0,0,0,0.3);
              "></div>`,
                            iconSize: [16, 16],
                            iconAnchor: [8, 8],
                        }),
                    }).addTo(map);

                    userMarker.bindPopup('📍 Your Location');
                    markersRef.current.push(userMarker);

                    // Center on user if no emergency location
                    if (!emergencyLocation) {
                        map.setView([latitude, longitude], zoom);
                    }
                },
                (error) => {
                    console.log('Geolocation error:', error.message);
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        }

        // Cleanup
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    // Update emergency marker
    useEffect(() => {
        if (!mapInstanceRef.current || !emergencyLocation) return;

        const map = mapInstanceRef.current;

        // Add emergency marker
        const marker = L.marker([emergencyLocation.lat, emergencyLocation.lng], {
            icon: emergencyIcon,
        }).addTo(map);

        marker.bindPopup(`
      <div style="text-align: center;">
        <strong style="color: #ef4444;">🚨 Emergency Location</strong><br>
        <span style="font-size: 12px;">${emergencyLocation.address || 'Location detected'}</span>
      </div>
    `).openPopup();

        markersRef.current.push(marker);

        // Center map on emergency
        map.setView([emergencyLocation.lat, emergencyLocation.lng], zoom);

        return () => {
            marker.remove();
        };
    }, [emergencyLocation]);

    // Update doctor markers
    useEffect(() => {
        if (!mapInstanceRef.current) return;

        const map = mapInstanceRef.current;

        // Remove old doctor markers
        markersRef.current.forEach(m => {
            if ((m as any)._isDoctor) m.remove();
        });

        // Add doctor markers
        doctorLocations.forEach((doctor) => {
            const marker = L.marker([doctor.lat, doctor.lng], {
                icon: doctorIcon,
            }).addTo(map);

            (marker as any)._isDoctor = true;

            marker.bindPopup(`
        <div style="text-align: center;">
          <strong style="color: #3b82f6;">👨‍⚕️ ${doctor.name}</strong><br>
          <span style="font-size: 12px;">${doctor.specialty || 'Doctor'}</span>
        </div>
      `);

            markersRef.current.push(marker);
        });

        // Fit bounds to show all markers if we have multiple
        if (emergencyLocation && doctorLocations.length > 0) {
            const bounds = L.latLngBounds([
                [emergencyLocation.lat, emergencyLocation.lng],
                ...doctorLocations.map(d => [d.lat, d.lng] as [number, number])
            ]);
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [doctorLocations]);

    return (
        <div
            ref={mapRef}
            style={{ height, width: '100%', borderRadius: '12px' }}
            className={`shadow-lg ${className}`}
        />
    );
}

export { emergencyIcon, doctorIcon };

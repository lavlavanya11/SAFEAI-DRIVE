'use client';
import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
};

const center = {
  lat: 12.9716,
  lng: 77.5946, // Default to Bangalore, India
};

const Map = () => {
  const [accidentZones, setAccidentZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load Google Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  // Fetch accident-prone zones from Firestore
  useEffect(() => {
    const fetchAccidentZones = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'accidentZones'));
        const zones = [];
        querySnapshot.forEach((doc) => {
          zones.push({
            id: doc.id,
            ...doc.data(),
          });
        });
        setAccidentZones(zones);
      } catch (error) {
        console.error('Error fetching accident zones:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAccidentZones();
  }, []);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          setUserLocation(center); // Fallback to default location
        }
      );
    } else {
      setUserLocation(center);
    }
  }, []);

  const onLoad = useCallback((map) => {
    // Optional: You can store the map instance here if needed
  }, []);

  const onUnmount = useCallback(() => {
    // Clean up when component unmounts
  }, []);

  if (loadError) {
    return (
      <div className="flex justify-center items-center h-96 bg-red-100 rounded-lg">
        <div className="text-red-600">Error loading Google Maps</div>
      </div>
    );
  }

  if (!isLoaded || loading) {
    return (
      <div className="flex justify-center items-center h-96 bg-gray-100 rounded-lg">
        <div className="text-gray-600">Loading map and accident-prone zones...</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="text-xl font-bold mb-4 text-red-600">Accident-Prone Zones Map</h2>
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={userLocation || center}
          zoom={12}
          onLoad={onLoad}
          onUnmount={onUnmount}
        >
          {/* User's current location marker */}
          {userLocation && isLoaded && (
            <Marker
              position={userLocation}
              icon={{
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="8" fill="#4F46E5"/>
                    <circle cx="12" cy="12" r="3" fill="white"/>
                  </svg>
                `),
                scaledSize: new google.maps.Size(24, 24),
              }}
            />
          )}

          {/* Accident-prone zone markers */}
          {isLoaded && accidentZones.map((zone) => (
            <Marker
              key={zone.id}
              position={{
                lat: zone.latitude,
                lng: zone.longitude,
              }}
              icon={{
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#DC2626"/>
                    <circle cx="12" cy="9" r="2.5" fill="white"/>
                    <text x="12" y="11" text-anchor="middle" fill="#DC2626" font-size="8">!</text>
                  </svg>
                `),
                scaledSize: new google.maps.Size(32, 32),
              }}
              onClick={() => setSelectedZone(zone)}
            />
          ))}

          {/* Info window for selected zone */}
          {selectedZone && (
            <InfoWindow
              position={{
                lat: selectedZone.latitude,
                lng: selectedZone.longitude,
              }}
              onCloseClick={() => setSelectedZone(null)}
            >
              <div className="p-2">
                <h3 className="font-bold text-red-600">{selectedZone.name || 'Accident-Prone Zone'}</h3>
                <p className="text-sm text-gray-600">
                  Accidents reported: {selectedZone.accidentCount || 'N/A'}
                </p>
                <p className="text-sm text-gray-600">
                  Risk level: {selectedZone.riskLevel || 'High'}
                </p>
                {selectedZone.description && (
                  <p className="text-sm mt-1">{selectedZone.description}</p>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      
      <div className="mt-2 text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
            <span>Your Location</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-600 rounded-full"></div>
            <span>Accident-Prone Zone</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Map;

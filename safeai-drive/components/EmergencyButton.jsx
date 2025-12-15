'use client';
import { useState, useEffect, useRef } from 'react';

const EmergencyButton = () => {
  const [isPressed, setIsPressed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [emergencyContacts] = useState([
    { name: 'Ambulance', number: '108', type: 'ambulance' },
    { name: 'Police', number: '100', type: 'police' },
    { name: 'Fire', number: '101', type: 'fire' }
  ]);
  
  const countdownInterval = useRef(null);
  const pressTimer = useRef(null);

  // Get user location for emergency services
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
        }
      );
    }
  }, []);

  // Handle emergency button press
  const handleEmergencyPress = () => {
    setIsPressed(true);
    setCountdown(5);

    // Start countdown
    countdownInterval.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval.current);
          triggerEmergencyCall();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Cancel emergency call
  const cancelEmergencyCall = () => {
    if (countdownInterval.current) {
      clearInterval(countdownInterval.current);
    }
    setIsPressed(false);
    setCountdown(0);
  };

  // Trigger emergency call
  const triggerEmergencyCall = () => {
    setIsPressed(false);
    
    // For ambulance service (main emergency)
    const ambulanceNumber = '108'; // India's ambulance number
    
    try {
      // Try to make phone call (works on mobile devices)
      if (typeof window !== 'undefined') {
        window.location.href = `tel:${ambulanceNumber}`;
      }
    } catch (error) {
      console.error('Error making call:', error);
    }

    // Send location to emergency services (simulated)
    sendLocationToEmergencyServices();
    
    // Show confirmation
    alert(`Emergency services have been contacted!\nAmbulance: ${ambulanceNumber}\n${userLocation ? `Location: ${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}` : 'Location unavailable'}`);
  };

  // Simulate sending location to emergency services
  const sendLocationToEmergencyServices = () => {
    if (userLocation) {
      const locationData = {
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        timestamp: new Date().toISOString(),
        emergencyType: 'accident'
      };
      
      // In a real app, this would send to emergency services API
      console.log('Sending location to emergency services:', locationData);
      
      // You could integrate with services like:
      // - Government emergency APIs
      // - Third-party emergency services
      // - SMS gateways for location sharing
    }
  };

  // Make direct call to specific service
  const makeDirectCall = (contact) => {
    try {
      if (typeof window !== 'undefined') {
        window.location.href = `tel:${contact.number}`;
      }
    } catch (error) {
      console.error('Error making call:', error);
    }
  };

  const getEmergencyIcon = (type) => {
    switch (type) {
      case 'ambulance': return '🚑';
      case 'police': return '🚓';
      case 'fire': return '🚒';
      default: return '📞';
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center text-red-600">Emergency Services</h2>
      
      {/* Main Emergency Button */}
      <div className="text-center mb-6">
        {!isPressed ? (
          <button
            onClick={handleEmergencyPress}
            className="w-32 h-32 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-bold rounded-full text-lg shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(145deg, #dc2626, #991b1b)',
              boxShadow: '0 8px 16px rgba(220, 38, 38, 0.3)'
            }}
          >
            <div className="flex flex-col items-center">
              <span className="text-3xl mb-1">🆘</span>
              <span className="text-sm">SOS</span>
            </div>
          </button>
        ) : (
          <div className="relative">
            <button
              className="w-32 h-32 bg-red-600 text-white font-bold rounded-full text-lg animate-pulse"
              disabled
            >
              <div className="flex flex-col items-center">
                <span className="text-2xl mb-1">{countdown}</span>
                <span className="text-xs">Calling...</span>
              </div>
            </button>
            
            {/* Cancel Button */}
            <button
              onClick={cancelEmergencyCall}
              className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded font-medium"
            >
              Cancel
            </button>
          </div>
        )}
        
        <p className="text-sm text-gray-600 mt-4">
          {!isPressed ? 'Press for 5 seconds to call ambulance' : 'Emergency call initiating...'}
        </p>
      </div>

      {/* Direct Call Buttons */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-center mb-3">Quick Dial</h3>
        {emergencyContacts.map((contact, index) => (
          <button
            key={index}
            onClick={() => makeDirectCall(contact)}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-between transition-colors duration-200"
          >
            <div className="flex items-center">
              <span className="text-2xl mr-3">{getEmergencyIcon(contact.type)}</span>
              <span>{contact.name}</span>
            </div>
            <span className="font-mono text-lg">{contact.number}</span>
          </button>
        ))}
      </div>

      {/* Location Info */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg">
        <h4 className="font-semibold mb-2">📍 Your Location</h4>
        {userLocation ? (
          <div className="text-sm text-gray-600">
            <p>Latitude: {userLocation.lat.toFixed(6)}</p>
            <p>Longitude: {userLocation.lng.toFixed(6)}</p>
            <p className="text-xs mt-1 text-green-600">✅ Location available for emergency services</p>
          </div>
        ) : (
          <div className="text-sm text-gray-500">
            <p>📍 Getting location...</p>
            <p className="text-xs mt-1">Enable location services for better emergency response</p>
          </div>
        )}
      </div>

      {/* Emergency Tips */}
      <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
        <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Emergency Tips</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Stay calm and speak clearly</li>
          <li>• Provide your exact location</li>
          <li>• Describe the emergency situation</li>
          <li>• Follow the operator's instructions</li>
          <li>• Don't hang up until told to do so</li>
        </ul>
      </div>

      {/* Disclaimer */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>This feature works best on mobile devices with calling capabilities.</p>
        <p>Emergency numbers shown are for India. Update for your region.</p>
      </div>
    </div>
  );
};

export default EmergencyButton;

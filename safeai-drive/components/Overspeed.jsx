'use client';
import { useState, useEffect, useRef } from 'react';

const Overspeed = () => {
  const [speed, setSpeed] = useState(0);
  const [isOverspeed, setIsOverspeed] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const watchId = useRef(null);
  const alertAudio = useRef(null);

  const SPEED_LIMIT = 60; // km/h

  // Convert meters per second to km/h
  const convertMpsToKmh = (mps) => {
    return mps * 3.6;
  };

  // Start tracking speed
  const startTracking = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    setIsTracking(true);
    setMaxSpeed(0);

    const options = {
      enableHighAccuracy: true,
      timeout: 10000, // Increased timeout
      maximumAge: 30000, // Allow cached positions up to 30 seconds old
    };

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        let currentSpeedKmh = 0;
        
        // Check if speed is available from GPS
        if (position.coords.speed !== null && position.coords.speed !== undefined && position.coords.speed >= 0) {
          currentSpeedKmh = convertMpsToKmh(position.coords.speed);
        } else {
          // Fallback: Speed might not be available on all devices/browsers
          // In a real app, you could calculate speed using position changes over time
          console.log('GPS speed not available, consider manual calculation or inform user');
          currentSpeedKmh = 0; // Set to 0 if not available
        }
        
        const roundedSpeed = Math.max(0, Math.round(currentSpeedKmh));
        
        setSpeed(roundedSpeed);
        setMaxSpeed(prev => Math.max(prev, roundedSpeed));

        // Check for overspeed (only if we have a valid speed reading)
        if (roundedSpeed > 0 && roundedSpeed > SPEED_LIMIT) {
          if (!isOverspeed) {
            setIsOverspeed(true);
            playAlert();
            // Show browser notification if permission granted
            if (Notification.permission === 'granted') {
              new Notification('Speed Alert!', {
                body: `You are exceeding ${SPEED_LIMIT} km/h limit. Current speed: ${roundedSpeed} km/h`,
                icon: '⚠️',
              });
            }
          }
        } else {
          setIsOverspeed(false);
        }
      },
      (error) => {
        console.error('Error watching position:', error);
        let errorMessage = 'Error tracking location. ';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Location access denied. Please enable location permissions.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.';
            break;
          default:
            errorMessage += 'Please ensure location services are enabled.';
            break;
        }
        
        alert(errorMessage);
        stopTracking();
      },
      options
    );
  };

  // Stop tracking speed
  const stopTracking = () => {
    if (watchId.current) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setIsTracking(false);
    setSpeed(0);
    setIsOverspeed(false);
  };

  // Play alert sound
  const playAlert = () => {
    if (alertAudio.current) {
      alertAudio.current.play().catch(e => console.log('Audio play failed:', e));
    }
  };

  // Request notification permission on component mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Create audio element for alerts (simple beep sound)
    try {
      alertAudio.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmQdBjiI0fTTfS0FJG/A7+CVRA0PVKzn4qVcFgpCleH0wl8eATZ+zff');
    } catch (e) {
      console.log('Audio initialization failed:', e);
    }
    
    // Cleanup on unmount
    return () => {
      if (watchId.current) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  const getSpeedColor = () => {
    if (speed === 0) return 'text-gray-500';
    if (speed <= SPEED_LIMIT * 0.8) return 'text-green-600';
    if (speed <= SPEED_LIMIT) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSpeedBgColor = () => {
    if (speed === 0) return 'bg-gray-100';
    if (speed <= SPEED_LIMIT * 0.8) return 'bg-green-100';
    if (speed <= SPEED_LIMIT) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center">Speed Monitor</h2>
      
      {/* Speed Display */}
      <div className={`${getSpeedBgColor()} rounded-lg p-6 mb-4 transition-all duration-300 ${isOverspeed ? 'animate-pulse border-2 border-red-500' : ''}`}>
        <div className="text-center">
          <div className={`text-6xl font-bold ${getSpeedColor()} mb-2`}>
            {speed}
          </div>
          <div className="text-lg text-gray-600 mb-4">km/h</div>
          
          {/* Speed Limit Indicator */}
          <div className="text-sm text-gray-500">
            Speed Limit: {SPEED_LIMIT} km/h
          </div>
          
          {/* Speed Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 mt-3">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                speed > SPEED_LIMIT 
                  ? 'bg-red-500' 
                  : speed > SPEED_LIMIT * 0.8 
                    ? 'bg-yellow-500' 
                    : 'bg-green-500'
              }`}
              style={{ 
                width: `${Math.min((speed / (SPEED_LIMIT * 1.2)) * 100, 100)}%` 
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Overspeed Alert */}
      {isOverspeed && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 animate-pulse">
          <div className="flex items-center">
            <span className="text-2xl mr-2">⚠️</span>
            <div>
              <strong className="font-bold">SPEED ALERT!</strong>
              <p className="text-sm">You are exceeding the speed limit!</p>
            </div>
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex gap-2 mb-4">
        {!isTracking ? (
          <button
            onClick={startTracking}
            className="flex-1 bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition-colors duration-200"
          >
            Start Tracking
          </button>
        ) : (
          <button
            onClick={stopTracking}
            className="flex-1 bg-red-500 hover:bg-red-700 text-white font-bold py-3 px-4 rounded transition-colors duration-200"
          >
            Stop Tracking
          </button>
        )}
      </div>

      {/* Stats */}
      {isTracking && (
        <div className="bg-gray-100 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{speed}</div>
              <div className="text-sm text-gray-600">Current Speed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{maxSpeed}</div>
              <div className="text-sm text-gray-600">Max Speed</div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!isTracking && (
        <div className="text-sm text-gray-600 text-center mt-4">
          <p>📍 Enable location services and start tracking to monitor your speed.</p>
          <p className="mt-2">⚠️ You'll get alerts when exceeding {SPEED_LIMIT} km/h.</p>
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-800">
              <strong>Note:</strong> Speed detection requires GPS with velocity data. 
              Some devices/browsers may not provide speed information. 
              Works best on mobile devices with GPS enabled.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Overspeed;

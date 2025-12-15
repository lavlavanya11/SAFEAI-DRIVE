'use client';
import { useState, useEffect } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const ReportAccident = () => {
  const [formData, setFormData] = useState({
    type: 'minor',
    severity: 'low',
    description: '',
    vehiclesInvolved: 1,
    injuries: false,
    roadCondition: 'good',
    weather: 'clear',
    time: new Date().toISOString().slice(0, 16),
  });
  
  const [userLocation, setUserLocation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');
  const [locationError, setLocationError] = useState('');

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          setLocationError('');
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationError('Unable to get location. Please enable location services.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
    }
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Submit accident report to Firestore
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userLocation) {
      setSubmitStatus('error: Location is required to submit a report.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('');

    try {
      // Prepare accident report data
      const accidentReport = {
        ...formData,
        location: {
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          accuracy: userLocation.accuracy,
        },
        timestamp: new Date(),
        reportedBy: 'anonymous', // In a real app, this would be the user's ID
        status: 'reported',
        vehiclesInvolved: parseInt(formData.vehiclesInvolved),
      };

      // Add to Firestore
      const docRef = await addDoc(collection(db, 'accidentReports'), accidentReport);
      
      console.log('Accident reported with ID:', docRef.id);
      setSubmitStatus('success: Accident reported successfully! Report ID: ' + docRef.id);
      
      // Reset form
      setFormData({
        type: 'minor',
        severity: 'low',
        description: '',
        vehiclesInvolved: 1,
        injuries: false,
        roadCondition: 'good',
        weather: 'clear',
        time: new Date().toISOString().slice(0, 16),
      });

      // Also add to accident zones collection for map display (if it's a severe accident)
      if (formData.severity === 'high' || formData.injuries) {
        try {
          await addDoc(collection(db, 'accidentZones'), {
            name: `Accident Zone - ${formData.type}`,
            latitude: userLocation.lat,
            longitude: userLocation.lng,
            accidentCount: 1,
            riskLevel: formData.severity,
            description: `Recent accident: ${formData.description}`,
            lastUpdated: new Date(),
          });
        } catch (error) {
          console.error('Error adding to accident zones:', error);
        }
      }

    } catch (error) {
      console.error('Error submitting report:', error);
      setSubmitStatus('error: Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center text-orange-600">Report Accident</h2>
      
      {/* Location Status */}
      <div className={`p-3 rounded-lg mb-4 ${userLocation ? 'bg-green-100 border-green-400' : 'bg-red-100 border-red-400'} border`}>
        <div className="flex items-center">
          <span className="text-lg mr-2">{userLocation ? '📍' : '❌'}</span>
          <div>
            {userLocation ? (
              <div>
                <p className="text-green-700 font-semibold">Location captured</p>
                <p className="text-green-600 text-sm">
                  {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)} 
                  (±{Math.round(userLocation.accuracy)}m)
                </p>
              </div>
            ) : (
              <div>
                <p className="text-red-700 font-semibold">Location required</p>
                <p className="text-red-600 text-sm">{locationError || 'Getting location...'}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Report Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Accident Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Accident Type *
          </label>
          <select
            name="type"
            value={formData.type}
            onChange={handleInputChange}
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="minor">Minor Collision</option>
            <option value="major">Major Collision</option>
            <option value="pedestrian">Pedestrian Involved</option>
            <option value="vehicle-breakdown">Vehicle Breakdown</option>
            <option value="road-hazard">Road Hazard</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Severity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Severity Level *
          </label>
          <select
            name="severity"
            value={formData.severity}
            onChange={handleInputChange}
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="low">Low - Property damage only</option>
            <option value="medium">Medium - Minor injuries</option>
            <option value="high">High - Serious injuries/fatalities</option>
          </select>
        </div>

        {/* Vehicles Involved */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Number of Vehicles Involved *
          </label>
          <input
            type="number"
            name="vehiclesInvolved"
            value={formData.vehiclesInvolved}
            onChange={handleInputChange}
            min="1"
            max="10"
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Injuries Checkbox */}
        <div className="flex items-center">
          <input
            type="checkbox"
            name="injuries"
            checked={formData.injuries}
            onChange={handleInputChange}
            className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
          />
          <label className="ml-2 text-sm text-gray-700">
            Are there any injuries?
          </label>
        </div>

        {/* Road Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Road Condition
          </label>
          <select
            name="roadCondition"
            value={formData.roadCondition}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
            <option value="under-construction">Under Construction</option>
            <option value="wet">Wet</option>
            <option value="icy">Icy</option>
          </select>
        </div>

        {/* Weather Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Weather Condition
          </label>
          <select
            name="weather"
            value={formData.weather}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="clear">Clear</option>
            <option value="cloudy">Cloudy</option>
            <option value="rainy">Rainy</option>
            <option value="foggy">Foggy</option>
            <option value="stormy">Stormy</option>
          </select>
        </div>

        {/* Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date and Time *
          </label>
          <input
            type="datetime-local"
            name="time"
            value={formData.time}
            onChange={handleInputChange}
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="3"
            placeholder="Provide additional details about the accident..."
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-vertical"
          ></textarea>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || !userLocation}
          className={`w-full py-3 px-4 rounded-md font-medium transition-colors duration-200 ${
            isSubmitting || !userLocation
              ? 'bg-gray-400 cursor-not-allowed text-white'
              : 'bg-orange-600 hover:bg-orange-700 text-white'
          }`}
        >
          {isSubmitting ? 'Submitting Report...' : 'Submit Accident Report'}
        </button>
      </form>

      {/* Status Message */}
      {submitStatus && (
        <div className={`mt-4 p-3 rounded-lg ${
          submitStatus.startsWith('success') 
            ? 'bg-green-100 text-green-700 border-green-400' 
            : 'bg-red-100 text-red-700 border-red-400'
        } border`}>
          <p className="font-medium">
            {submitStatus.startsWith('success') ? '✅ Success!' : '❌ Error!'}
          </p>
          <p className="text-sm">
            {submitStatus.replace(/^(success|error): /, '')}
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
        <h4 className="font-semibold text-blue-800 mb-2">ℹ️ Important Information</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• This report will be stored for traffic analysis</li>
          <li>• Your location is automatically captured</li>
          <li>• For emergencies, use the Emergency Button instead</li>
          <li>• High severity accidents may create accident-prone zones</li>
          <li>• Reports are anonymous but help improve road safety</li>
        </ul>
      </div>
    </div>
  );
};

export default ReportAccident;

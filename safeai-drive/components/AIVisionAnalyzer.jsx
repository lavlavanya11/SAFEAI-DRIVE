'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Scan,
  Brain,
  Activity,
  Zap,
  Shield
} from 'lucide-react';
import { cn, playSound, vibrate } from '../lib/utils';
import aiService from '../lib/aiService';
import toast from 'react-hot-toast';

const AIVisionAnalyzer = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [hazards, setHazards] = useState([]);
  const [confidence, setConfidence] = useState(0);
  const [realTimeAnalysis, setRealTimeAnalysis] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Initialize camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Use rear camera if available
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
        toast.success('Camera activated for AI analysis');
        
        if (realTimeAnalysis) {
          startRealTimeAnalysis();
        }
      }
    } catch (error) {
      toast.error('Camera access denied or unavailable');
      console.error('Camera error:', error);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setRealTimeAnalysis(false);
  };

  // Capture and analyze frame
  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsAnalyzing(true);
    playSound('click');
    vibrate([100]);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get image data for analysis
    const imageData = canvas.toDataURL('image/jpeg', 0.8);

    try {
      // Simulate AI computer vision analysis
      const analysisResult = await aiService.analyzeRoadConditions(imageData);
      
      setAnalysis(analysisResult);
      setHazards(analysisResult.hazards || []);
      setConfidence(analysisResult.confidence || 0);

      // Play appropriate sound based on risk level
      if (analysisResult.overallRisk === 'high') {
        playSound('alert');
        vibrate([200, 100, 200]);
        toast.error('High risk detected!');
      } else if (analysisResult.overallRisk === 'medium') {
        playSound('alert');
        vibrate([100]);
        toast.warning('Medium risk detected');
      } else {
        playSound('success');
        toast.success('Road conditions look safe');
      }

    } catch (error) {
      toast.error('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Real-time analysis
  const startRealTimeAnalysis = () => {
    if (!cameraActive) return;
    
    setRealTimeAnalysis(true);
    
    const analyzeInterval = setInterval(async () => {
      if (realTimeAnalysis && cameraActive) {
        await captureAndAnalyze();
      } else {
        clearInterval(analyzeInterval);
      }
    }, 3000); // Analyze every 3 seconds
  };

  const stopRealTimeAnalysis = () => {
    setRealTimeAnalysis(false);
  };

  useEffect(() => {
    return () => {
      stopCamera(); // Cleanup on unmount
    };
  }, []);

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'high': return 'text-red-500 bg-red-50';
      case 'medium': return 'text-yellow-500 bg-yellow-50';
      case 'low': return 'text-green-500 bg-green-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  const getHazardIcon = (type) => {
    switch (type) {
      case 'pothole': return AlertTriangle;
      case 'wet_road': return Activity;
      case 'poor_visibility': return Eye;
      default: return AlertTriangle;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <motion.div
          className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center"
          animate={{ 
            boxShadow: isAnalyzing ? [
              "0 0 20px rgba(59, 130, 246, 0.5)",
              "0 0 40px rgba(147, 51, 234, 0.5)",
              "0 0 20px rgba(59, 130, 246, 0.5)"
            ] : "0 0 20px rgba(59, 130, 246, 0.3)"
          }}
          transition={{ duration: 2, repeat: isAnalyzing ? Infinity : 0 }}
        >
          <Eye className="w-10 h-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          AI Vision Analyzer
        </h2>
        <p className="text-gray-600">
          Real-time road hazard detection using computer vision AI
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Camera Feed */}
        <div className="space-y-4">
          <div className="relative bg-gray-900 rounded-2xl overflow-hidden aspect-video">
            {cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="hidden"
                />
                
                {/* Analysis Overlay */}
                {isAnalyzing && (
                  <motion.div
                    className="absolute inset-0 bg-blue-500/20 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.div
                      className="w-32 h-32 border-4 border-white rounded-full"
                      animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <div className="w-full h-full flex items-center justify-center">
                        <Brain className="w-12 h-12 text-white" />
                      </div>
                    </motion.div>
                  </motion.div>
                )}

                {/* Hazard Indicators */}
                {hazards.length > 0 && (
                  <div className="absolute top-4 left-4 space-y-2">
                    {hazards.map((hazard, index) => {
                      const Icon = getHazardIcon(hazard.type);
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center space-x-2 bg-red-500/80 text-white px-3 py-1 rounded-full text-sm"
                        >
                          <Icon className="w-4 h-4" />
                          <span>{hazard.type.replace('_', ' ')}</span>
                          <span className="text-xs">({Math.round(hazard.confidence * 100)}%)</span>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {/* Real-time indicator */}
                {realTimeAnalysis && (
                  <motion.div
                    className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span>LIVE AI</span>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Camera not active</p>
                  <p className="text-sm">Enable camera to start AI analysis</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex space-x-2">
            <motion.button
              onClick={cameraActive ? stopCamera : startCamera}
              className={cn(
                "flex-1 py-3 px-4 rounded-2xl font-semibold transition-all",
                cameraActive 
                  ? "bg-red-500 hover:bg-red-600 text-white" 
                  : "bg-blue-500 hover:bg-blue-600 text-white"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Camera className="w-5 h-5 mr-2 inline" />
              {cameraActive ? 'Stop Camera' : 'Start Camera'}
            </motion.button>

            {cameraActive && (
              <motion.button
                onClick={captureAndAnalyze}
                disabled={isAnalyzing}
                className="flex-1 py-3 px-4 bg-purple-500 hover:bg-purple-600 text-white rounded-2xl font-semibold transition-all disabled:opacity-50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Scan className="w-5 h-5 mr-2 inline" />
                {isAnalyzing ? 'Analyzing...' : 'Analyze Now'}
              </motion.button>
            )}
          </div>

          {cameraActive && (
            <motion.button
              onClick={realTimeAnalysis ? stopRealTimeAnalysis : startRealTimeAnalysis}
              className={cn(
                "w-full py-3 px-4 rounded-2xl font-semibold transition-all",
                realTimeAnalysis
                  ? "bg-orange-500 hover:bg-orange-600 text-white"
                  : "bg-green-500 hover:bg-green-600 text-white"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Zap className="w-5 h-5 mr-2 inline" />
              {realTimeAnalysis ? 'Stop Real-time' : 'Start Real-time'}
            </motion.button>
          )}
        </div>

        {/* Analysis Results */}
        <div className="space-y-6">
          {analysis ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Overall Risk */}
              <div className={cn(
                "p-6 rounded-2xl border-2",
                analysis.overallRisk === 'high' && "border-red-200 bg-red-50",
                analysis.overallRisk === 'medium' && "border-yellow-200 bg-yellow-50",
                analysis.overallRisk === 'low' && "border-green-200 bg-green-50"
              )}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">Overall Risk Assessment</h3>
                  <motion.div
                    className={cn(
                      "px-3 py-1 rounded-full text-sm font-semibold uppercase",
                      getRiskColor(analysis.overallRisk)
                    )}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {analysis.overallRisk} Risk
                  </motion.div>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>AI Confidence</span>
                    <span>{Math.round(confidence * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                      className="bg-blue-500 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${confidence * 100}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </div>
              </div>

              {/* Detected Hazards */}
              {hazards.length > 0 && (
                <div className="p-6 bg-white rounded-2xl border">
                  <h3 className="text-lg font-bold mb-4 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
                    Detected Hazards
                  </h3>
                  <div className="space-y-3">
                    {hazards.map((hazard, index) => {
                      const Icon = getHazardIcon(hazard.type);
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <Icon className={cn(
                              "w-5 h-5",
                              hazard.severity === 'high' && "text-red-500",
                              hazard.severity === 'medium' && "text-yellow-500",
                              hazard.severity === 'low' && "text-green-500"
                            )} />
                            <div>
                              <p className="font-medium capitalize">
                                {hazard.type.replace('_', ' ')}
                              </p>
                              <p className="text-sm text-gray-500">
                                Severity: {hazard.severity}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{Math.round(hazard.confidence * 100)}%</p>
                            <p className="text-xs text-gray-500">Confidence</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* AI Recommendations */}
              {analysis.recommendations && (
                <div className="p-6 bg-blue-50 rounded-2xl border border-blue-200">
                  <h3 className="text-lg font-bold mb-4 flex items-center text-blue-800">
                    <Shield className="w-5 h-5 mr-2" />
                    AI Safety Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {analysis.recommendations.map((recommendation, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start space-x-2 text-blue-700"
                      >
                        <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{recommendation}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Brain className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No analysis yet</p>
              <p>Start the camera and analyze a frame to see AI insights</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIVisionAnalyzer;

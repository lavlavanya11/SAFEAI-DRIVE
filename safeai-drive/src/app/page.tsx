'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Brain, 
  Shield, 
  Zap, 
  MapPin, 
  Phone, 
  AlertTriangle, 
  Sparkles,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  Moon,
  Sun,
  Mic,
  MicOff
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

import Map from '../../components/Map';
import Overspeed from '../../components/Overspeed';
import EmergencyButton from '../../components/EmergencyButton';
import ReportAccident from '../../components/ReportAccident';
import AIChatAssistant from '../../components/AIChatAssistant';
import AIVisionAnalyzer from '../../components/AIVisionAnalyzer';
import { cn, playSound, vibrate } from '../../lib/utils';
import aiService from '../../lib/aiService';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [aiPrediction, setAiPrediction] = useState(null);
  const heroRef = useRef(null);
  const particlesRef = useRef(null);

  const tabs = [
    { id: 'dashboard', name: 'AI Dashboard', icon: Brain, gradient: 'from-purple-500 to-pink-500' },
    { id: 'vision', name: 'AI Vision', icon: Brain, gradient: 'from-indigo-500 to-purple-500' },
    { id: 'map', name: 'Smart Map', icon: MapPin, gradient: 'from-blue-500 to-cyan-500' },
    { id: 'speed', name: 'Speed AI', icon: Zap, gradient: 'from-green-500 to-emerald-500' },
    { id: 'emergency', name: 'Emergency', icon: Shield, gradient: 'from-red-500 to-orange-500' },
    { id: 'report', name: 'AI Report', icon: AlertTriangle, gradient: 'from-yellow-500 to-amber-500' },
  ];

  // AI Prediction simulation
  useEffect(() => {
    const generateAIPrediction = () => {
      const predictions = [
        { type: 'safe', message: 'Current route is optimal for safety', confidence: 94 },
        { type: 'warning', message: 'Higher traffic detected ahead', confidence: 87 },
        { type: 'danger', message: 'Accident-prone zone in 2km', confidence: 92 },
      ];
      setAiPrediction(predictions[Math.floor(Math.random() * predictions.length)]);
    };

    generateAIPrediction();
    const interval = setInterval(generateAIPrediction, 10000);
    return () => clearInterval(interval);
  }, []);

  // GSAP Animations
  useEffect(() => {
    if (heroRef.current) {
      const tl = gsap.timeline();
      
      tl.from('.hero-title', {
        y: 100,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out'
      })
      .from('.hero-subtitle', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power2.out'
      }, '-=0.8')
      .from('.hero-buttons', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, '-=0.6');

      // Floating animation for elements
      gsap.to('.floating', {
        y: -10,
        duration: 2,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: -1
      });
    }
  }, []);

  // Voice command simulation
  useEffect(() => {
    if (isVoiceEnabled && 'webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        if (command.includes('emergency')) {
          setActiveTab('emergency');
          toast.success('Emergency activated by voice');
        } else if (command.includes('map')) {
          setActiveTab('map');
          toast.success('Map opened by voice');
        }
      };
    }
  }, [isVoiceEnabled]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    playSound('click');
    vibrate([50]);
  };

  return (
    <div className={cn("min-h-screen transition-colors duration-500", 
      isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100'
    )}>
      <Toaster position="top-right" />
      
      {/* Premium Header */}
      <header className="fixed top-0 w-full z-50 backdrop-blur-lg bg-white/10 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <motion.div 
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  SafeAI Drive
                </h1>
                <p className="text-xs text-gray-500">AI-Powered Safety</p>
              </div>
            </motion.div>
            
            <div className="flex items-center space-x-3">
              {/* Voice Control */}
              <motion.button
                onClick={() => {
                  setIsVoiceEnabled(!isVoiceEnabled);
                  toast.success(isVoiceEnabled ? 'Voice disabled' : 'Voice enabled');
                }}
                className={cn(
                  'p-2 rounded-lg transition-all duration-200',
                  isVoiceEnabled ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                )}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isVoiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </motion.button>
              
              {/* Dark Mode Toggle */}
              <motion.button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-lg bg-gray-200 text-gray-600 hover:bg-gray-300 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </motion.button>
              
              {/* Sound Toggle */}
              <motion.button
                onClick={() => {
                  setIsPlaying(!isPlaying);
                  playSound('click');
                }}
                className="p-2 rounded-lg bg-gray-200 text-gray-600 hover:bg-gray-300 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isPlaying ? <Volume2 className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-20 pb-16 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-72 h-72 bg-purple-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-10 right-10 w-72 h-72 bg-yellow-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center">
            <motion.h1 
              className="hero-title text-6xl lg:text-8xl font-black mb-6"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              Drive Safe
              <br />
              <span className="text-transparent bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text">
                Drive Smart
              </span>
            </motion.h1>
            
            <motion.p className="hero-subtitle text-xl lg:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Experience the future of road safety with AI-powered accident prevention,
              real-time hazard detection, and intelligent route optimization.
            </motion.p>
            
            <motion.div className="hero-buttons flex flex-col sm:flex-row gap-4 justify-center items-center">
              <motion.button
                onClick={() => {
                  handleTabChange('dashboard');
                  toast.success('Welcome to SafeAI Drive!', { 
                    icon: '🚗',
                    style: {
                      borderRadius: '10px',
                      background: '#333',
                      color: '#fff',
                    }
                  });
                }}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-2xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Start AI Journey
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.button>
              
              <motion.button
                className="px-8 py-4 bg-white/20 backdrop-blur-sm text-gray-700 font-semibold rounded-2xl border border-white/30 hover:bg-white/30 transition-all duration-300"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                Watch Demo
              </motion.button>
            </motion.div>
            
            {/* AI Prediction Display */}
            {aiPrediction && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'mt-8 mx-auto max-w-md p-4 rounded-2xl backdrop-blur-sm border',
                  aiPrediction.type === 'safe' && 'bg-green-500/10 border-green-500/20',
                  aiPrediction.type === 'warning' && 'bg-yellow-500/10 border-yellow-500/20',
                  aiPrediction.type === 'danger' && 'bg-red-500/10 border-red-500/20'
                )}
              >
                <div className="flex items-center gap-3">
                  <Brain className="w-6 h-6 text-purple-500 floating" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      AI Prediction: {aiPrediction.message}
                    </p>
                    <p className="text-xs text-gray-500">
                      Confidence: {aiPrediction.confidence}%
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Premium Navigation Tabs */}
      <nav className="sticky top-20 z-40 backdrop-blur-lg bg-white/30 border-y border-white/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex space-x-2 py-4 overflow-x-auto">
            {tabs.map((tab, index) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'relative flex items-center gap-3 px-6 py-3 rounded-2xl font-medium transition-all duration-300 whitespace-nowrap',
                    activeTab === tab.id 
                      ? 'text-white shadow-lg scale-105' 
                      : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                  )}
                  style={{
                    background: activeTab === tab.id 
                      ? `linear-gradient(135deg, var(--tw-gradient-stops))` 
                      : 'transparent'
                  }}
                  className={cn(
                    'relative flex items-center gap-3 px-6 py-3 rounded-2xl font-medium transition-all duration-300 whitespace-nowrap',
                    activeTab === tab.id 
                      ? `bg-gradient-to-r ${tab.gradient} text-white shadow-lg scale-105` 
                      : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                  )}
                  whileHover={{ scale: activeTab === tab.id ? 1.05 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Icon className="w-5 h-5" />
                  {tab.name}
                  {activeTab === tab.id && (
                    <motion.div
                      className="absolute inset-0 bg-white/20 rounded-2xl"
                      layoutId="activeTab"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="backdrop-blur-lg bg-white/40 rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
          >
            {activeTab === 'dashboard' && (
              <div className="p-8">
                <div className="text-center mb-8">
                  <motion.div 
                    className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Brain className="w-10 h-10 text-white" />
                  </motion.div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                    AI Safety Dashboard
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Real-time AI analysis of your driving environment
                  </p>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {[
                    { label: 'Safe Miles', value: '12,847', change: '+15%', color: 'green' },
                    { label: 'Alerts Prevented', value: '43', change: '+8%', color: 'blue' },
                    { label: 'AI Accuracy', value: '96.7%', change: '+2%', color: 'purple' }
                  ].map((stat, index) => (
                    <motion.div
                      key={index}
                      className={`p-6 rounded-2xl bg-gradient-to-br ${
                        stat.color === 'green' ? 'from-green-400 to-emerald-500' :
                        stat.color === 'blue' ? 'from-blue-400 to-cyan-500' :
                        'from-purple-400 to-pink-500'
                      } text-white`}
                      whileHover={{ scale: 1.05, y: -5 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="text-3xl font-bold">{stat.value}</div>
                      <div className="text-white/80">{stat.label}</div>
                      <div className="text-sm text-white/60 mt-1">{stat.change} vs last month</div>
                    </motion.div>
                  ))}
                </div>

                {/* AI Features Preview */}
                <div className="mb-8 p-6 bg-gradient-to-r from-purple-900/10 to-pink-900/10 rounded-2xl border border-purple-200/20">
                  <h3 className="text-xl font-bold mb-4 text-center">🤖 Advanced AI Features</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 p-3 bg-white/50 rounded-lg">
                      <Brain className="w-8 h-8 text-purple-600" />
                      <div>
                        <p className="font-semibold">Computer Vision Analysis</p>
                        <p className="text-sm text-gray-600">Real-time road hazard detection</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-white/50 rounded-lg">
                      <Sparkles className="w-8 h-8 text-pink-600" />
                      <div>
                        <p className="font-semibold">Predictive Analytics</p>
                        <p className="text-sm text-gray-600">AI accident risk prediction</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-white/50 rounded-lg">
                      <Mic className="w-8 h-8 text-blue-600" />
                      <div>
                        <p className="font-semibold">Voice AI Assistant</p>
                        <p className="text-sm text-gray-600">Natural language commands</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-white/50 rounded-lg">
                      <Zap className="w-8 h-8 text-green-600" />
                      <div>
                        <p className="font-semibold">Behavior Learning</p>
                        <p className="text-sm text-gray-600">Adaptive safety recommendations</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {tabs.slice(1).map((tab, index) => {
                    const Icon = tab.icon;
                    return (
                      <motion.button
                        key={tab.id}
                        onClick={() => handleTabChange(tab.id)}
                        className={`p-6 rounded-2xl bg-gradient-to-br ${tab.gradient} text-white hover:shadow-xl transition-all duration-300`}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                      >
                        <Icon className="w-8 h-8 mb-3" />
                        <div className="font-semibold">{tab.name}</div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'vision' && (
              <div className="p-8">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    AI Computer Vision
                  </h2>
                  <p className="text-gray-600">
                    Advanced computer vision AI for real-time road hazard detection and analysis
                  </p>
                </div>
                <AIVisionAnalyzer />
              </div>
            )}

            {activeTab === 'map' && (
              <div className="p-8">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                    AI-Powered Safety Map
                  </h2>
                  <p className="text-gray-600">
                    Real-time accident-prone zone detection with machine learning
                  </p>
                </div>
                <Map />
              </div>
            )}

            {activeTab === 'speed' && (
              <div className="p-8">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                    Intelligent Speed Monitor
                  </h2>
                  <p className="text-gray-600">
                    AI-enhanced speed tracking with predictive safety alerts
                  </p>
                </div>
                <div className="flex justify-center">
                  <Overspeed />
                </div>
              </div>
            )}

            {activeTab === 'emergency' && (
              <div className="p-8">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent mb-2">
                    Emergency Response Center
                  </h2>
                  <p className="text-gray-600">
                    Instant emergency services with AI-powered location sharing
                  </p>
                </div>
                <div className="flex justify-center">
                  <EmergencyButton />
                </div>
              </div>
            )}

            {activeTab === 'report' && (
              <div className="p-8">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent mb-2">
                    AI Accident Reporter
                  </h2>
                  <p className="text-gray-600">
                    Smart accident reporting with automated data collection
                  </p>
                </div>
                <div className="flex justify-center">
                  <ReportAccident />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Premium Footer */}
      <footer className="relative mt-20 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900"></div>
        <div className="absolute inset-0" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Ccircle cx=\'30\' cy=\'30\' r=\'1\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")', opacity: '0.2' }}></div>
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Brand Section */}
            <div className="md:col-span-2">
              <motion.div 
                className="flex items-center space-x-3 mb-4"
                whileHover={{ scale: 1.05 }}
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">SafeAI Drive</h3>
                  <p className="text-purple-300 text-sm">AI-Powered Road Safety</p>
                </div>
              </motion.div>
              <p className="text-gray-300 max-w-md">
                Revolutionary AI technology that makes every journey safer through intelligent accident prevention, 
                real-time hazard detection, and predictive safety analytics.
              </p>
            </div>
            
            {/* Features */}
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Features</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-400" />
                  AI Safety Dashboard
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  Smart Route Analysis
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-green-400" />
                  Speed Intelligence
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-red-400" />
                  Emergency Response
                </li>
              </ul>
            </div>
            
            {/* Contact */}
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Emergency</h4>
              <div className="space-y-2 text-gray-300">
                <p className="text-sm">For immediate emergencies:</p>
                <p className="text-xl font-bold text-red-400">108 (Ambulance)</p>
                <p className="text-xl font-bold text-blue-400">100 (Police)</p>
                <p className="text-xl font-bold text-orange-400">101 (Fire)</p>
              </div>
            </div>
          </div>
          
          {/* Bottom Section */}
          <div className="border-t border-gray-700 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm mb-4 md:mb-0">
                © 2025 SafeAI Drive. Built with ❤️ using Next.js, Firebase, AI & Google Maps.
              </p>
              <div className="flex space-x-4">
                {['Privacy', 'Terms', 'Support', 'About'].map((item, index) => (
                  <motion.button
                    key={item}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {item}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Disclaimer */}
          <motion.div 
            className="mt-6 p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <p className="text-yellow-200 text-sm text-center">
              ⚠️ This app enhances safety but doesn't replace careful driving. 
              Always follow traffic rules and call emergency services directly in emergencies.
            </p>
          </motion.div>
        </div>
      </footer>
      
      {/* AI Chat Assistant - Always available */}
      <AIChatAssistant />
    </div>
  );
}

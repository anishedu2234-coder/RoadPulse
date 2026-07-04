import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Shield,
  HardHat,
  Bell,
  Search,
  Camera,
  Cpu,
  MapPin,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Navigation,
  Share2,
  Bookmark,
  Map as MapIcon,
  Home,
  ClipboardList,
  AlertTriangle,
  RefreshCw,
  PhoneCall,
  Check,
  LogOut,
  ArrowRight,
  Eye,
  FileText,
  CheckCircle2,
  Activity,
  X
} from 'lucide-react';

// ==========================================
// TYPES & DATA STRUCTURES
// ==========================================

interface Crew {
  id: string;
  name: string;
  leader: string;
  vehicle: string;
  etaMinutes: number;
  phone: string;
  distanceMiles: number;
  status: 'available' | 'on-break' | 'in-transit';
  recommended?: boolean;
}

interface Pothole {
  id: string;
  roadName: string;
  ward: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'reported' | 'ai-verified' | 'supervisor-approved' | 'crew-assigned' | 'crew-en-route' | 'repair-in-progress' | 'ai-verification' | 'completed';
  confidence: number;
  depthCm: number;
  diameterCm: number;
  surfaceType: string;
  distanceMiles: number;
  timestamp: string;
  gps: string;
  latlng: [number, number];
  notes?: string;
  beforePhoto: string; 
  afterPhoto?: string;
  crew?: Crew;
  metrics?: {
    surfaceSmoothness: number;
    crackDetection: number;
    waterPooling: number;
    roadMarkings: number;
    overallQuality: number;
  };
  history: { time: string; event: string; actor: string }[];
}

// Global mock crews list
const MOCK_CREWS: Crew[] = [
  {
    id: 'crew-delta',
    name: 'Crew Delta',
    leader: 'Rajesh Kumar',
    vehicle: 'Tata Ace DL-1A-4832',
    etaMinutes: 12,
    phone: '+91 98110 55432',
    distanceMiles: 0.8,
    status: 'available',
    recommended: true
  },
  {
    id: 'crew-alpha',
    name: 'Crew Alpha',
    leader: 'Vikram Singh',
    vehicle: 'Mahindra Bolero DL-2C-9874',
    etaMinutes: 18,
    phone: '+91 95400 12894',
    distanceMiles: 1.2,
    status: 'available'
  },
  {
    id: 'crew-beta',
    name: 'Crew Beta',
    leader: 'Satish Pal',
    vehicle: 'Eicher Pro DL-4S-2391',
    etaMinutes: 25,
    phone: '+91 88260 77112',
    distanceMiles: 2.5,
    status: 'on-break'
  }
];

// Initial mock potholes
const INITIAL_POTHOLES: Pothole[] = [
  {
    id: 'RP-2407-089',
    roadName: 'Sunset Boulevard',
    ward: 'Ward 12 (Dwarka)',
    severity: 'critical',
    status: 'ai-verification',
    confidence: 94,
    depthCm: 12,
    diameterCm: 84,
    surfaceType: 'Broken Asphalt',
    distanceMiles: 0.8,
    timestamp: '2026-07-04 11:20 AM',
    gps: '28.5721° N, 77.0543° E',
    latlng: [28.5721, 77.0543],
    notes: 'Severe cavitation causing vehicles to swerve into oncoming traffic lane.',
    beforePhoto: 'Sunset Blvd Pothole B-Overlay',
    afterPhoto: 'Sunset Blvd Repaired Cover',
    crew: MOCK_CREWS[0],
    metrics: {
      surfaceSmoothness: 94,
      crackDetection: 89,
      waterPooling: 95,
      roadMarkings: 86,
      overallQuality: 91
    },
    history: [
      { time: '11:20 AM', event: 'Pothole detected & uploaded by AI Patrol Camera #4', actor: 'AI System' },
      { time: '11:21 AM', event: 'AI Verified with 94% confidence. Classed: CRITICAL', actor: 'AI Brain' },
      { time: '11:35 AM', event: 'Work Order Approved & Dispatched', actor: 'Supervisor (Anjali S.)' },
      { time: '11:42 AM', event: 'Crew Delta marked Arrived at site', actor: 'Crew Leader (Rajesh K.)' },
      { time: '12:15 PM', event: 'Repair Completed. Uploaded After Photo. Awaiting Final Audit', actor: 'Crew Leader (Rajesh K.)' }
    ]
  },
  {
    id: 'RP-2407-090',
    roadName: 'Dwarka Sector 12 Main Rd',
    ward: 'Ward 12 (Dwarka)',
    severity: 'high',
    status: 'reported',
    confidence: 87,
    depthCm: 8,
    diameterCm: 62,
    surfaceType: 'Asphalt Concrete',
    distanceMiles: 1.5,
    timestamp: '2026-07-04 12:45 PM',
    gps: '28.5912° N, 77.0682° E',
    latlng: [28.5912, 77.0682],
    notes: 'Located right next to a school bus stop. High risk of pedestrian hazard.',
    beforePhoto: 'Dwarka Sec 12 Pothole Cover',
    history: [
      { time: '12:45 PM', event: 'Citizen Amit S. uploaded report with photo', actor: 'Citizen Portal' },
      { time: '12:45 PM', event: 'AI edge validation completed (Confidence: 87%)', actor: 'AI Brain' }
    ]
  },
  {
    id: 'RP-2407-091',
    roadName: 'Connaught Place Inner Circle',
    ward: 'Ward 3 (CP)',
    severity: 'critical',
    status: 'crew-assigned',
    confidence: 96,
    depthCm: 15,
    diameterCm: 98,
    surfaceType: 'Dense Bituminous Macadam',
    distanceMiles: 3.4,
    timestamp: '2026-07-04 10:15 AM',
    gps: '28.6304° N, 77.2177° E',
    latlng: [28.6304, 77.2177],
    notes: 'Huge crater near parking block F. Damaged 2 car rims already.',
    beforePhoto: 'CP Inner Circle Crater',
    crew: MOCK_CREWS[1],
    history: [
      { time: '10:15 AM', event: 'Report filed by AI Mobile Patrol Unit #4', actor: 'Field App' },
      { time: '10:16 AM', event: 'Classified Critical by AI Brain', actor: 'AI Brain' },
      { time: '10:30 AM', event: 'Dispatched to Crew Alpha', actor: 'Supervisor (Anjali S.)' }
    ]
  },
  {
    id: 'RP-2407-085',
    roadName: 'Ring Road near Safdarjung',
    ward: 'Ward 8 (Safdarjung)',
    severity: 'medium',
    status: 'completed',
    confidence: 89,
    depthCm: 6,
    diameterCm: 45,
    surfaceType: 'Asphalt',
    distanceMiles: 5.2,
    timestamp: '2026-07-03 09:15 AM',
    gps: '28.5672° N, 77.2101° E',
    latlng: [28.5672, 77.2101],
    notes: 'Minor surface chipping repaired before expansion.',
    beforePhoto: 'Ring Road Chipping',
    afterPhoto: 'Ring Road Sealed Patch',
    crew: MOCK_CREWS[1],
    metrics: {
      surfaceSmoothness: 96,
      crackDetection: 94,
      waterPooling: 92,
      roadMarkings: 98,
      overallQuality: 95
    },
    history: [
      { time: 'Jul 3, 09:15 AM', event: 'System alert flagged', actor: 'AI Prediction' },
      { time: 'Jul 3, 10:00 AM', event: 'Crew Alpha assigned', actor: 'Supervisor (Anjali S.)' },
      { time: 'Jul 3, 11:30 AM', event: 'Repair marked complete', actor: 'Crew Leader (Vikram S.)' },
      { time: 'Jul 3, 01:00 PM', event: 'AI audited & closed ticket', actor: 'AI System' }
    ]
  }
];

function App() {
  // ==========================================
  // NAVIGATION & VIEW STATES
  // ==========================================
  const [appState, setAppState] = useState<'splash' | 'citizen-dashboard' | 'pothole-details' | 'report-scan' | 'report-detect' | 'report-form' | 'report-success' | 'command-center' | 'dispatch-management' | 'crew-portal' | 'ai-verification'>('splash');
  const [commandCenterTab, setCommandCenterTab] = useState<'operations' | 'analytics'>('operations');
  const [citizenTab, setCitizenTab] = useState<'home' | 'map' | 'reports' | 'profile'>('home');
  
  // Data States
  const [potholes, setPotholes] = useState<Pothole[]>(INITIAL_POTHOLES);
  const [selectedPotholeId, setSelectedPotholeId] = useState<string>('RP-2407-089');
  const [selectedCrewId, setSelectedCrewId] = useState<string>('crew-delta');
  
  // Reporting Form States
  const [newReportRoadName, setNewReportRoadName] = useState<string>('Vasant Kunj Bypass Rd, Sector C');
  const [newReportSeverity, setNewReportSeverity] = useState<'critical' | 'high' | 'medium' | 'low'>('critical');
  const [newReportNotes, setNewReportNotes] = useState<string>('');
  const newReportGps = '28.5276° N, 77.1512° E';
  
  // UI Interactive States
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [reportedPotholeId, setReportedPotholeId] = useState('RP-2607-092');
  const [notifications, setNotifications] = useState<string[]>([
    "Report RP-2407-090 classified as High Severity.",
    "Crew Delta is en route to Sunset Boulevard.",
    "Ward 12 Pothole risk factor updated to 87%."
  ]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  
  // Search / Filters in Command Center
  const [filterWard, setFilterWard] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Map interactive states
  const [highlightSafeRoute, setHighlightSafeRoute] = useState(false);

  // Leaflet Map Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);

  const supervisorMapContainerRef = useRef<HTMLDivElement>(null);
  const supervisorMapInstanceRef = useRef<L.Map | null>(null);
  const supervisorMarkersGroupRef = useRef<L.LayerGroup | null>(null);

  // Citizen Map Controller
  useEffect(() => {
    const shouldRenderMap = appState === 'citizen-dashboard' && citizenTab === 'map';
    
    if (!shouldRenderMap) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersGroupRef.current = null;
        routeLineRef.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapContainerRef.current, {
          zoomControl: false,
          attributionControl: true
        }).setView([28.5721, 77.12], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(mapInstanceRef.current);

        markersGroupRef.current = L.layerGroup().addTo(mapInstanceRef.current);
      }

      if (markersGroupRef.current) {
        markersGroupRef.current.clearLayers();

        potholes.forEach((p) => {
          const isSelected = p.id === selectedPotholeId;
          const markerHtml = `
            <div class="map-pothole-dot-marker ${p.status === 'completed' ? 'completed' : p.severity} ${isSelected ? 'selected' : ''}">
              ${p.status === 'completed' ? '✓' : '<div class="marker-center-dot"></div>'}
            </div>
          `;

          const markerIcon = L.divIcon({
            className: 'custom-leaflet-marker-wrapper',
            html: markerHtml,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          });

          L.marker(p.latlng, { icon: markerIcon })
            .addTo(markersGroupRef.current!)
            .on('click', () => {
              setSelectedPotholeId(p.id);
            });
        });
      }

      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }

      if (highlightSafeRoute && mapInstanceRef.current) {
        const routeCoords: [number, number][] = [
          [28.5672, 77.2101],
          [28.5721, 77.0543],
          [28.5912, 77.0682]
        ];
        routeLineRef.current = L.polyline(routeCoords, {
          color: '#10B981',
          weight: 6,
          dashArray: '10, 5'
        }).addTo(mapInstanceRef.current);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [appState, citizenTab, potholes, selectedPotholeId, highlightSafeRoute]);

  // Supervisor Map Controller
  useEffect(() => {
    const shouldRenderSupMap = appState === 'command-center' && commandCenterTab === 'operations';

    if (!shouldRenderSupMap) {
      if (supervisorMapInstanceRef.current) {
        supervisorMapInstanceRef.current.remove();
        supervisorMapInstanceRef.current = null;
        supervisorMarkersGroupRef.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      if (!supervisorMapContainerRef.current) return;

      if (!supervisorMapInstanceRef.current) {
        supervisorMapInstanceRef.current = L.map(supervisorMapContainerRef.current, {
          zoomControl: false,
          attributionControl: true
        }).setView([28.5721, 77.12], 11);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(supervisorMapInstanceRef.current);

        supervisorMarkersGroupRef.current = L.layerGroup().addTo(supervisorMapInstanceRef.current);
      }

      if (supervisorMarkersGroupRef.current) {
        supervisorMarkersGroupRef.current.clearLayers();

        potholes.forEach((p) => {
          const isSelected = p.id === selectedPotholeId;
          const markerHtml = `
            <div class="map-pothole-dot-marker ${p.status === 'completed' ? 'completed' : p.severity} ${isSelected ? 'selected' : ''}">
              ${p.status === 'completed' ? '✓' : '<div class="marker-center-dot"></div>'}
            </div>
          `;

          const markerIcon = L.divIcon({
            className: 'custom-leaflet-marker-wrapper',
            html: markerHtml,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });

          L.marker(p.latlng, { icon: markerIcon })
            .addTo(supervisorMarkersGroupRef.current!)
            .on('click', () => {
              setSelectedPotholeId(p.id);
              if (p.status === 'ai-verification') {
                setAppState('ai-verification');
              } else if (p.status === 'reported') {
                setAppState('dispatch-management');
              } else {
                setAppState('pothole-details');
              }
            });
        });
      }
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [appState, commandCenterTab, potholes, selectedPotholeId]);
  
  // Before-After Slider Drag state
  const [sliderPos, setSliderPos] = useState(50); // percentage 0-100
  const sliderRef = useRef<HTMLDivElement>(null);
  
  // Crew progress state simulations
  const [crewActiveJobId, setCrewActiveJobId] = useState<string>('RP-2407-091');
  const [crewJobStep, setCrewJobStep] = useState<'list' | 'arrived' | 'before-uploading' | 'checklist' | 'after-uploading' | 'completed-summary'>('list');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  
  // Selected pothole object helper
  const selectedPothole = potholes.find(p => p.id === selectedPotholeId) || potholes[0];
  

  
  // Handle Before-After Slider dragging
  const handleSliderMove = (clientX: number) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handleSliderTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  const handleSliderMouseDown = () => {
    const onMouseMove = (moveEvent: MouseEvent) => {
      handleSliderMove(moveEvent.clientX);
    };
    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Run mock scanner timer
  useEffect(() => {
    if (appState === 'report-scan') {
      const timer = setTimeout(() => {
        setAppState('report-detect');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [appState]);

  // Simulate file upload progress
  const startPhotoUpload = (nextStep: typeof crewJobStep) => {
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setCrewJobStep(nextStep);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  // Dispatch Action
  const handleConfirmDispatch = () => {
    setIsDispatchModalOpen(true);
  };
  
  const completeDispatchFlow = () => {
    setIsDispatchModalOpen(false);
    // Update status in local potholes state
    setPotholes(prev => prev.map(p => {
      if (p.id === selectedPotholeId) {
        return {
          ...p,
          status: 'crew-assigned',
          crew: MOCK_CREWS.find(c => c.id === selectedCrewId)
        };
      }
      return p;
    }));
    setNotifications(prev => [`Crew dispatched to ${selectedPothole.roadName}`, ...prev]);
    setAppState('command-center');
  };

  // AI Verification Approval
  const handleApproveRepair = () => {
    setIsVerificationModalOpen(true);
  };
  
  const finalizeVerification = () => {
    setIsVerificationModalOpen(false);
    setPotholes(prev => prev.map(p => {
      if (p.id === selectedPotholeId) {
        return {
          ...p,
          status: 'completed',
          history: [
            { time: 'Just Now', event: 'Supervisor approved repair. Asset register ledger sync complete.', actor: 'Supervisor Anjali' },
            ...p.history
          ]
        };
      }
      return p;
    }));
    setAppState('command-center');
  };

  const handleReworkRequest = () => {
    setPotholes(prev => prev.map(p => {
      if (p.id === selectedPotholeId) {
        return {
          ...p,
          status: 'crew-assigned',
          history: [
            { time: 'Just Now', event: 'Audit rejected. Rework order sent to Crew Delta.', actor: 'Supervisor Anjali' },
            ...p.history
          ]
        };
      }
      return p;
    }));
    alert("Rework dispatch order successfully synced to Crew Delta.");
    setAppState('command-center');
  };

  // Submit Pothole Report
  const handleReportSubmit = () => {
    const newId = `RP-2607-0${92 + potholes.length}`;
    setReportedPotholeId(newId);
    
    const newPothole: Pothole = {
      id: newId,
      roadName: newReportRoadName || 'Unnamed Road',
      ward: 'Ward 12 (Dwarka)',
      severity: newReportSeverity,
      status: 'reported',
      confidence: 94,
      depthCm: 12,
      diameterCm: 84,
      surfaceType: 'Broken Asphalt',
      distanceMiles: 0.1,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      gps: newReportGps,
      latlng: [28.5276, 77.1512],
      notes: newReportNotes,
      beforePhoto: 'New Pothole Asset B-Image',
      history: [
        { time: 'Just Now', event: 'Report filed by Citizen', actor: 'Citizen Portal' },
        { time: 'Just Now', event: 'AI edge validation completed (Confidence: 94%)', actor: 'AI Brain' }
      ]
    };
    
    setPotholes([newPothole, ...potholes]);
    setNotifications(prev => [`New report filed: ${newPothole.roadName}`, ...prev]);
    setAppState('report-success');
  };

  return (
    <div id="root">
      
      {/* ==========================================
          VIEW: SPLASH SCREEN (Landing Page)
          ========================================== */}
      {appState === 'splash' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="splash-container"
        >
          <div className="splash-glow-accent-top"></div>
          <div className="splash-glow-accent-bottom"></div>
          
          <div className="splash-top-meta">
            <span className="splash-badge">Municipal Portal v2.4</span>
            <div className="splash-live-status">
              <span className="splash-live-dot"></span> Live Node Connection
            </div>
          </div>

          {/* Logo & Headline */}
          <div className="splash-main">
            <div className="radar-wrapper">
              <div className="radar-pulse-ring"></div>
              <div className="radar-core-logo">
                <svg className="w-12 h-12 text-[#FF7A00]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" style={{ width: '48px', height: '48px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>

            <h1 className="splash-title">
              RoadPulse <span>AI</span>
            </h1>
            <p className="splash-tagline">Predict. Detect. Repair.</p>
            <p className="splash-subtitle">
              AI-powered road intelligence for smarter cities. Real-time telemetry, predictive mapping, and automated dispatch.
            </p>

            {/* Loop Flow Animation */}
            <div className="pipeline-wrapper">
              <div className="pipeline-flex">
                
                <div className="pipeline-step">
                  <div className="pipeline-icon-box success">
                    <Camera className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </div>
                  <span className="pipeline-label success">Camera</span>
                </div>
                
                <ChevronRight className="pipeline-arrow" style={{ width: '12px', height: '12px' }} />
                
                <div className="pipeline-step">
                  <div className="pipeline-icon-box active">
                    <Cpu className="w-4 h-4 animate-spin" style={{ width: '16px', height: '16px', animationDuration: '3s' }} />
                  </div>
                  <span className="pipeline-label active">AI Brain</span>
                </div>
                
                <ChevronRight className="pipeline-arrow" style={{ width: '12px', height: '12px' }} />

                <div className="pipeline-step">
                  <div className="pipeline-icon-box">
                    <MapPin className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </div>
                  <span className="pipeline-label">Map Pin</span>
                </div>
                
                <ChevronRight className="pipeline-arrow" style={{ width: '12px', height: '12px' }} />

                <div className="pipeline-step">
                  <div className="pipeline-icon-box">
                    <HardHat className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </div>
                  <span className="pipeline-label">Crew</span>
                </div>
                
                <ChevronRight className="pipeline-arrow" style={{ width: '12px', height: '12px' }} />

                <div className="pipeline-step">
                  <div className="pipeline-icon-box">
                    <Sparkles className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </div>
                  <span className="pipeline-label">Repaired</span>
                </div>
              </div>
            </div>
          </div>

          {/* Role Login Buttons */}
          <div className="splash-button-group">
            <button
              onClick={() => { setAppState('citizen-dashboard'); setCitizenTab('home'); }}
              className="btn-primary-glow"
            >
              <div className="flex items-center gap-3">
                <div className="btn-icon-inside">
                  <User className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Continue as Citizen</span>
              </div>
              <ArrowRight className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
            </button>

            <button
              onClick={() => { setAppState('command-center'); setCommandCenterTab('operations'); }}
              className="btn-secondary-flat"
            >
              <div className="flex items-center gap-3">
                <div className="btn-secondary-flat-icon">
                  <Shield className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Supervisor Login</span>
              </div>
              <ChevronRight className="w-5 h-5" style={{ width: '20px', height: '20px', color: '#6B7280' }} />
            </button>

            <button
              onClick={() => { setAppState('crew-portal'); setCrewJobStep('list'); }}
              className="btn-secondary-flat"
            >
              <div className="flex items-center gap-3">
                <div className="btn-secondary-flat-icon">
                  <HardHat className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Crew Login</span>
              </div>
              <ChevronRight className="w-5 h-5" style={{ width: '20px', height: '20px', color: '#6B7280' }} />
            </button>
          </div>

          <div className="splash-footer">
            <span>RoadPulse Autonomous System</span>
            <span>v1.2.0-beta-build.829</span>
          </div>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: CITIZEN DASHBOARD
          ========================================== */}
      {appState === 'citizen-dashboard' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="citizen-container"
        >
          {/* Top App Bar */}
          <header className="citizen-header">
            <div className="citizen-header-left" onClick={() => setAppState('splash')}>
              <div className="citizen-logo-icon">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" style={{ width: '20px', height: '20px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="citizen-logo-text">
                RoadPulse<span>AI</span>
              </span>
            </div>

            <div className="citizen-header-right">
              <button className="icon-btn-round">
                <Search className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
              </button>
              
              {/* Notification icon */}
              <div className="relative">
                <button 
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className="icon-btn-round"
                >
                  <Bell className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
                  <span className="absolute rounded-full" style={{ width: '8px', height: '8px', backgroundColor: '#FF7A00', top: '4px', right: '4px' }}></span>
                </button>
                
                {/* Notification Dropdown Panel */}
                <AnimatePresence>
                  {isNotificationOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="notifications-dropdown"
                    >
                      <h4 className="notifications-title">Recent Alerts</h4>
                      <div>
                        {notifications.map((n, i) => (
                          <div key={i} className="notification-item">
                            <span className="notification-dot"></span>
                            <span>{n}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Avatar */}
              <div 
                onClick={() => setCitizenTab('profile')}
                className="avatar-circle"
              >
                A
              </div>
            </div>
          </header>

          {/* Citizen Views Routing */}
          <main className="citizen-main-content">
            
            {/* TAB VIEW: HOME (Dashboard summary) */}
            {citizenTab === 'home' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                {/* Safety Summary Card */}
                <div className="safety-card">
                  <div className="safety-card-glow-bg"></div>
                  
                  <div>
                    <h2 className="safety-card-title">Good Afternoon 👋</h2>
                    <p className="safety-card-subtitle">Your Daily Route telemetry</p>
                  </div>
                  
                  {/* Info metric grid */}
                  <div className="safety-metrics-grid">
                    <div className="safety-metric-item">
                      <span className="safety-metric-label">Hazards</span>
                      <span className="safety-metric-value-red">
                        <AlertTriangle className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> 3 Potholes
                      </span>
                    </div>
                    <div className="safety-metric-item middle">
                      <span className="safety-metric-label">Est. Delay</span>
                      <span className="safety-metric-value-amber">4 Minutes</span>
                    </div>
                    <div className="safety-metric-item right">
                      <span className="safety-metric-label">Safety Rating</span>
                      <span className="safety-metric-value-green">
                        <Sparkles className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> Safe Path
                      </span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setCitizenTab('map');
                      setHighlightSafeRoute(true);
                    }}
                    className="safety-card-cta"
                  >
                    <Navigation className="w-4 h-4 fill-white" style={{ width: '16px', height: '16px' }} />
                    Navigate Safely
                  </button>
                </div>

                {/* Simulated Potholes Map Mini View */}
                <div className="registry-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="registry-header" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>
                    <h3 className="registry-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}>
                      <MapIcon className="w-4 h-4" style={{ width: '16px', height: '16px', color: '#FF7A00' }} /> Interactive Road Map
                    </h3>
                    <button 
                      onClick={() => setCitizenTab('map')}
                      style={{ border: 'none', background: 'transparent', color: '#FF7A00', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer' }}
                    >
                      Maximize Map ➔
                    </button>
                  </div>
                  
                  {/* Map Preview Grid */}
                  <div className="map-view-canvas" style={{ height: '192px', borderRadius: '12px' }}>
                    <div className="absolute inset-0 grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', opacity: 0.2, pointerEvents: 'none' }}>
                      {Array.from({ length: 72 }).map((_, i) => (
                        <div key={i} style={{ border: '0.5px solid white' }}></div>
                      ))}
                    </div>
                    
                    {/* Fake Roads */}
                    <div className="absolute bg-white" style={{ top: '30%', left: 0, width: '100%', height: '24px', opacity: 0.9 }}></div>
                    <div className="absolute bg-white" style={{ top: 0, left: '45%', width: '32px', height: '100%', opacity: 0.9 }}></div>
                    
                    {/* Current User Marker */}
                    <div className="absolute" style={{ top: '50%', left: '48%', transform: 'translate(-50%, -50%)' }}>
                      <div className="flex items-center justify-center rounded-full bg-blue-500" style={{ width: '16px', height: '16px', border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        <div className="bg-white rounded-full" style={{ width: '6px', height: '6px' }}></div>
                      </div>
                    </div>

                    {/* Quick Hazard Marker */}
                    <div className="absolute" style={{ top: '25%', left: '25%', transform: 'translate(-50%, -50%)' }}>
                      <span className="rounded-full bg-red-500" style={{ width: '12px', height: '12px', border: '1px solid white', display: 'block' }}></span>
                    </div>

                    <div className="absolute" style={{ top: '65%', left: '75%', transform: 'translate(-50%, -50%)' }}>
                      <span className="rounded-full bg-amber-500" style={{ width: '12px', height: '12px', border: '1px solid white', display: 'block' }}></span>
                    </div>

                    <div className="absolute bg-white" style={{ bottom: '8px', left: '8px', padding: '4px 8px', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', color: '#6B7280', border: '1px solid #E5E7EB' }}>
                      GPS Lock: Active
                    </div>
                  </div>
                </div>

                {/* Quick Alerts & Reports List */}
                <div className="registry-card">
                  <h3 className="registry-title" style={{ fontSize: '15px', borderBottom: '1px solid #F3F4F6', paddingBottom: '8px', marginBottom: '12px' }}>Your Submitted Reports</h3>
                  <div className="registry-list">
                    {potholes.filter(p => p.id === 'RP-2407-090' || p.id.startsWith('RP-2607')).map((p) => (
                      <div 
                        key={p.id}
                        onClick={() => {
                          setSelectedPotholeId(p.id);
                          setAppState('pothole-details');
                        }}
                        className="registry-item"
                        style={{ padding: '12px' }}
                      >
                        <div className="registry-item-flex">
                          <div className="registry-item-badge-box orange" style={{ width: '36px', height: '36px' }}>
                            RP
                          </div>
                          <div>
                            <h4 className="registry-item-road" style={{ fontSize: '13px' }}>{p.roadName}</h4>
                            <div className="registry-item-meta" style={{ fontSize: '10px' }}>
                              <span>{p.timestamp}</span>
                              <span className="badge-status orange" style={{ fontSize: '8px' }}>{p.severity}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span className={`badge-status ${p.status === 'completed' ? 'green' : 'orange'}`}>
                            {p.status === 'completed' ? 'Repaired' : 'In Progress'}
                          </span>
                          <ChevronRight className="w-4 h-4" style={{ width: '16px', height: '16px', color: '#9CA3AF' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB VIEW: INTERACTIVE FULL MAP */}
            {citizenTab === 'map' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="map-frame-box"
              >
                {/* Map Control Overlay Banner */}
                <div className="map-control-overlay">
                  <div className="map-title-indicator">
                    <MapIcon className="w-4 h-4 text-[#FF7A00]" style={{ width: '16px', height: '16px' }} />
                    <span>Live Telemetry Map</span>
                  </div>
                  <div className="map-control-actions">
                    <button 
                      onClick={() => setHighlightSafeRoute(!highlightSafeRoute)}
                      className={`map-btn-action ${highlightSafeRoute ? 'active' : 'inactive'}`}
                    >
                      {highlightSafeRoute ? 'Safe Route Active' : 'Show Safe Route'}
                    </button>
                    <button 
                      onClick={() => {
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.setView([28.5721, 77.12], 12);
                        }
                      }}
                      className="map-btn-recenter"
                    >
                      <RefreshCw className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                    </button>
                  </div>
                </div>

                {/* Real Interactive Map Canvas */}
                <div 
                  ref={mapContainerRef}
                  className="map-view-canvas"
                  style={{ width: '100%', height: '100%', zIndex: 1 }}
                />

                {/* Bottom floating details card of selected pothole */}
                <div className="map-floating-details">
                  <div className="map-details-header">
                    <div className="map-details-meta">
                      <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', letterSpacing: '0.05em' }}>{selectedPothole.id}</span>
                      <h4 className="map-details-road">{selectedPothole.roadName}</h4>
                      <p className="map-details-gps">
                        <MapPin className="w-3.5 h-3.5 text-[#FF7A00]" style={{ width: '14px', height: '14px' }} /> {selectedPothole.gps}
                      </p>
                    </div>
                    <span className={`badge-status ${selectedPothole.status === 'completed' ? 'green' : 'red'}`}>
                      {selectedPothole.status === 'completed' ? 'Repaired' : selectedPothole.severity}
                    </span>
                  </div>

                  <div className="map-details-actions">
                    <button 
                      onClick={() => setAppState('pothole-details')}
                      className="map-details-btn-inspect"
                    >
                      <Eye className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} /> Full Inspection File
                    </button>
                    <button 
                      onClick={() => alert(`Directions shared. Navigation running in route.`)}
                      className="map-details-btn-directions"
                    >
                      Directions
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB VIEW: LIST OF REPORTS */}
            {citizenTab === 'reports' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="registry-card"
              >
                <div className="registry-header">
                  <h3 className="registry-title">Live Pothole Registry</h3>
                  <span className="registry-count">{potholes.length} Registered Incidents</span>
                </div>
                
                <div className="registry-list">
                  {potholes.map(p => (
                    <div 
                      key={p.id}
                      onClick={() => {
                        setSelectedPotholeId(p.id);
                        setAppState('pothole-details');
                      }}
                      className="registry-item"
                    >
                      <div className="registry-item-flex">
                        <div className={`registry-item-badge-box ${p.severity === 'critical' ? 'red' : 'orange'}`}>
                          {p.severity.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="registry-item-road">{p.roadName}</h4>
                          <div className="registry-item-meta">
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} /> {p.distanceMiles} miles away</span>
                            <span>•</span>
                            <span>{p.timestamp}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="registry-item-right-flex">
                        <span style={{ fontSize: '11px', color: '#6B7280', marginRight: '8px' }}>AI Match: <strong>{p.confidence}%</strong></span>
                        <span className={`badge-status ${p.status === 'completed' ? 'green' : 'orange'}`}>
                          {p.status.replace('-', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB VIEW: USER PROFILE */}
            {citizenTab === 'profile' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="registry-card"
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <div className="registry-header" style={{ paddingBottom: '16px', marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="avatar-circle" style={{ width: '56px', height: '56px', fontSize: '20px' }}>
                      A
                    </div>
                    <div>
                      <h3 className="registry-title" style={{ fontSize: '18px' }}>Amit Sharma</h3>
                      <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>Verified Citizen Member</p>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', textAlign: 'center' }}>
                    <span style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: 'bold', textTransform: 'uppercase' }}>Reports Filed</span>
                    <h4 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', marginTop: '4px' }}>12</h4>
                  </div>
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', textAlign: 'center' }}>
                    <span style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: 'bold', textTransform: 'uppercase' }}>Repairs Completed</span>
                    <h4 style={{ fontSize: '24px', fontWeight: 'bold', color: '#22C55E', marginTop: '4px' }}>9</h4>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button 
                    onClick={() => alert("Notification settings synchronized.")}
                    className="crew-checklist-item-btn"
                  >
                    <span>Notification Settings</span>
                    <ChevronRight className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </button>
                  <button 
                    onClick={() => setAppState('splash')}
                    className="crew-checklist-item-btn"
                    style={{ borderColor: '#FEE2E2', backgroundColor: '#FEF2F2', color: '#DC2626', marginTop: '12px' }}
                  >
                    <span>Log Out from Portal</span>
                    <LogOut className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
              </motion.div>
            )}

          </main>

          {/* Bottom Floating Sheet/Bar details */}
          <div className="bottom-alerts-bar">
            <div className="alerts-indicator">
              <span className="alerts-live-dot"></span>
              <span>Today's Alerts: 3 critical active</span>
            </div>
            <span>Nearby Hazards: 12 geolocated</span>
          </div>

          {/* Citizen Bottom Navigation */}
          <nav className="bottom-nav-bar">
            <button 
              onClick={() => setCitizenTab('home')}
              className={`bottom-nav-btn ${citizenTab === 'home' ? 'active' : ''}`}
            >
              <Home className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
              <span className="bottom-nav-label">Home</span>
            </button>

            <button 
              onClick={() => setCitizenTab('map')}
              className={`bottom-nav-btn ${citizenTab === 'map' ? 'active' : ''}`}
            >
              <MapIcon className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
              <span className="bottom-nav-label">Map</span>
            </button>

            {/* Redesigned Center Action Trigger */}
            <button 
              onClick={() => {
                setAppState('report-scan');
                setNewReportRoadName('Vasant Kunj Bypass Rd, Sector C');
                setNewReportSeverity('critical');
                setNewReportNotes('');
              }}
              className="bottom-nav-btn-center"
            >
              <div className="bottom-nav-center-glow"></div>
              <Camera className="w-5 h-5 text-white" style={{ width: '20px', height: '20px' }} />
            </button>

            <button 
              onClick={() => setCitizenTab('reports')}
              className={`bottom-nav-btn ${citizenTab === 'reports' ? 'active' : ''}`}
            >
              <ClipboardList className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
              <span className="bottom-nav-label">Reports</span>
            </button>

            <button 
              onClick={() => setCitizenTab('profile')}
              className={`bottom-nav-btn ${citizenTab === 'profile' ? 'active' : ''}`}
            >
              <User className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
              <span className="bottom-nav-label">Profile</span>
            </button>
          </nav>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: POTHOLE DETAILS PAGE (Citizen View)
          ========================================== */}
      {appState === 'pothole-details' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="audit-details-container"
        >
          {/* Header */}
          <header className="audit-header">
            <button 
              onClick={() => {
                if (selectedPothole.id.startsWith('RP-2607')) {
                  setAppState('citizen-dashboard');
                  setCitizenTab('reports');
                } else {
                  setAppState('citizen-dashboard');
                }
              }}
              className="audit-btn-back"
            >
              <ChevronLeft className="w-5 h-5" style={{ width: '20px', height: '20px' }} /> Back
            </button>
            <span className="audit-header-title">Audit File: {selectedPothole.id}</span>
            <span className="badge-status red">{selectedPothole.severity}</span>
          </header>

          <main className="audit-main-content">
            
            {/* Hero Image / Mock telemetry view */}
            <div 
              className="hero-telemetry-card"
              style={{
                backgroundImage: `url(${selectedPothole.status === 'completed' ? '/pothole_after.png' : '/pothole_before.png'})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
              }}
            >
              <div className="hero-overlay-gradient"></div>
              
              {/* Highlight bounding box if AI-verified */}
              {selectedPothole.status !== 'completed' && (
                <div className="hero-bounding-box-ai">
                  <div className="hero-box-tag">AI Box</div>
                </div>
              )}

              {selectedPothole.status === 'completed' && (
                <div className="hero-bounding-box-ai success">
                  <div className="hero-box-tag success">AI Clean PASS</div>
                </div>
              )}

              {/* Badges overlay */}
              <div className="hero-meta-overlay">
                <div>
                  <h3 className="hero-meta-road">{selectedPothole.roadName}</h3>
                  <p className="hero-meta-gps">{selectedPothole.gps}</p>
                </div>
                <div className="badge-ai-confidence">
                  <Cpu className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} /> AI Verified {selectedPothole.confidence}%
                </div>
              </div>
            </div>

            {/* General Info */}
            <div className="audit-meta-summary-card">
              <div className="meta-summary-flex">
                <span style={{ color: '#9CA3AF' }}>Distance from you</span>
                <span style={{ fontWeight: 'bold' }}>{selectedPothole.distanceMiles} miles away</span>
              </div>
              <div className="meta-summary-item">
                <span style={{ color: '#9CA3AF' }}>Estimated Dimensions</span>
                <span style={{ fontWeight: 'bold' }}>{selectedPothole.diameterCm}cm Dia × {selectedPothole.depthCm}cm Depth</span>
              </div>
              <div className="meta-summary-item">
                <span style={{ color: '#9CA3AF' }}>Surface Layer</span>
                <span style={{ fontWeight: 'bold' }}>{selectedPothole.surfaceType}</span>
              </div>
            </div>

            {/* Large Animated Repair Timeline */}
            <div className="lifecycle-timeline-card">
              <h3 className="registry-title" style={{ fontSize: '14px', borderBottom: '1px solid #F3F4F6', paddingBottom: '8px' }}>Repair Lifecycle Status</h3>
              
              {/* Steps indicator */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
                {[
                  { key: 'reported', label: 'Incident Reported' },
                  { key: 'ai-verified', label: 'AI Validation' },
                  { key: 'crew-assigned', label: 'Crew Assigned' },
                  { key: 'ai-verification', label: 'AI Quality Audit' },
                  { key: 'completed', label: 'Completed & Sealed' }
                ].map((step, idx) => {
                  const isCurrent = selectedPothole.status === step.key;
                  const statusOrder = ['reported', 'ai-verified', 'crew-assigned', 'ai-verification', 'completed'];
                  const currentIdx = statusOrder.indexOf(selectedPothole.status);
                  const isCompleted = statusOrder.indexOf(step.key) < currentIdx;

                  return (
                    <div key={step.key} className="timeline-step-row">
                      {/* Vertical line between nodes */}
                      {idx < 4 && (
                        <div className={`timeline-vertical-bar ${isCompleted ? 'completed' : 'pending'}`}></div>
                      )}
                      
                      {/* Node Indicator */}
                      <div className={`timeline-node-dot ${
                        isCurrent ? 'current' : isCompleted ? 'completed' : 'pending'
                      }`}>
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} />
                        ) : isCurrent ? (
                          <Cpu className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} />
                        ) : (
                          <div className="timeline-node-center-dot"></div>
                        )}
                      </div>
                      
                      {/* Label */}
                      <div className="timeline-label-flex">
                        <span className={`timeline-label-text ${isCurrent ? 'current' : isCompleted ? 'completed' : ''}`}>
                          {step.label}
                        </span>
                        {isCurrent && (
                          <span className="timeline-active-tag">Active State</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Crew Card Details */}
            {selectedPothole.crew && (
              <div className="dispatch-crew-card">
                <div className="dispatch-crew-header-flex">
                  <span style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: 'bold', textTransform: 'uppercase' }}>Assigned Dispatch</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#FF7A00', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Navigation className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} /> ETA: {selectedPothole.crew.etaMinutes} mins
                  </span>
                </div>
                
                <div className="dispatch-crew-body-flex">
                  <div>
                    <h4 className="crew-desc-name">{selectedPothole.crew.name}</h4>
                    <p className="crew-desc-leader">Leader: {selectedPothole.crew.leader}</p>
                    <p className="crew-desc-vehicle">Truck: {selectedPothole.crew.vehicle}</p>
                  </div>
                  <a 
                    href={`tel:${selectedPothole.crew.phone}`}
                    className="btn-phone-call"
                  >
                    <PhoneCall className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </a>
                </div>
              </div>
            )}

            {/* Before-After Image Slider */}
            {selectedPothole.status === 'completed' && (
              <div className="slider-review-card">
                <div className="slider-review-header">
                  <h3 className="registry-title" style={{ fontSize: '14px' }}>Before / After Quality Review</h3>
                  <span className="slider-rating-badge">
                    Quality Rating: 91% PASS
                  </span>
                </div>
                
                {/* The Draggable Slider Box */}
                <div 
                  ref={sliderRef}
                  onTouchMove={handleSliderTouchMove}
                  className="slider-container"
                  style={{ width: '100%', height: '192px', borderRadius: '12px', border: '1px solid #E5E7EB' }}
                >
                  {/* Before state (underlayer) */}
                  <div 
                    className="slider-before" 
                    style={{ 
                      backgroundImage: `url(/pothole_before.png)`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <div style={{ padding: '8px 16px', border: '1px solid #EF4444', borderRadius: '6px', opacity: 0.9, backgroundColor: 'rgba(239, 68, 68, 0.85)', color: 'white', fontSize: '10px', fontWeight: 'bold', zIndex: 10 }}>
                      FAULTED BEFORE
                    </div>
                  </div>

                  {/* After state (clipped overlayer) */}
                  <div 
                    className="slider-after" 
                    style={{ 
                      backgroundImage: `url(/pothole_after.png)`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      clipPath: `inset(0 0 0 ${sliderPos}%)`
                    }}
                  >
                    <div style={{ padding: '8px 16px', border: '1px solid #22C55E', borderRadius: '6px', opacity: 0.9, backgroundColor: 'rgba(34, 197, 94, 0.85)', color: 'white', fontSize: '10px', fontWeight: 'bold', zIndex: 10 }}>
                      SEALED AFTER
                    </div>
                  </div>

                  {/* Handle line */}
                  <div 
                    className="slider-handle"
                    style={{ left: `${sliderPos}%` }}
                    onMouseDown={handleSliderMouseDown}
                  >
                    <div className="slider-handle-button">
                      ↔
                    </div>
                  </div>
                </div>

                <span style={{ fontSize: '9px', color: '#9CA3AF', textAlign: 'center', display: 'block' }}>Drag the slider handle to inspect work overlay</span>
                
                {/* Metrics Progress bars */}
                {selectedPothole.metrics && (
                  <div className="slider-review-progress-list">
                    <div className="progress-metric-item">
                      <div className="progress-metric-header">
                        <span>Surface Smoothness</span>
                        <span style={{ fontWeight: 'bold' }}>{selectedPothole.metrics.surfaceSmoothness}%</span>
                      </div>
                      <div className="progress-metric-track">
                        <div className="progress-metric-fill" style={{ width: `${selectedPothole.metrics.surfaceSmoothness}%` }}></div>
                      </div>
                    </div>

                    <div className="progress-metric-item">
                      <div className="progress-metric-header">
                        <span>Crack Detection</span>
                        <span style={{ fontWeight: 'bold' }}>{selectedPothole.metrics.crackDetection}%</span>
                      </div>
                      <div className="progress-metric-track">
                        <div className="progress-metric-fill" style={{ width: `${selectedPothole.metrics.crackDetection}%` }}></div>
                      </div>
                    </div>

                    <div className="progress-metric-item">
                      <div className="progress-metric-header">
                        <span>Water Pooling Protection</span>
                        <span style={{ fontWeight: 'bold' }}>{selectedPothole.metrics.waterPooling}%</span>
                      </div>
                      <div className="progress-metric-track">
                        <div className="progress-metric-fill" style={{ width: `${selectedPothole.metrics.waterPooling}%` }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Audit History Log */}
            <div className="ledger-log-card">
              <h3 className="registry-title" style={{ fontSize: '14px', borderBottom: '1px solid #F3F4F6', paddingBottom: '8px' }}>Audit Ledger Events</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                {selectedPothole.history.map((log, index) => (
                  <div key={index} className="ledger-log-item">
                    <span className="ledger-log-time">{log.time}</span>
                    <div>
                      <p className="ledger-log-text">{log.event}</p>
                      <span className="ledger-log-actor">Triggered by: {log.actor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Details page Action buttons */}
            <div className="actions-buttons-grid-3">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`RoadPulse Incident ID: ${selectedPothole.id}`);
                  alert("Incident reference URL copied to clipboard.");
                }}
                className="btn-action-card-white"
              >
                <Share2 className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> Share
              </button>
              
              <button 
                onClick={() => alert(`Subscribed to real-time SMS updates for ${selectedPothole.id}`)}
                className="btn-action-card-white"
              >
                <Bookmark className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> Alert
              </button>

              <button 
                onClick={() => alert("Launching offline route instructions.")}
                className="btn-action-card-orange"
              >
                <Navigation className="w-4 h-4 fill-white" style={{ width: '16px', height: '16px' }} /> Route
              </button>
            </div>

          </main>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: AI REPORTING FLOW - STEP 1 (SCANNER)
          ========================================== */}
      {appState === 'report-scan' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="splash-container"
        >
          <div className="gis-grid-overlay"></div>
          
          <div className="splash-top-meta">
            <span className="splash-badge">LiDAR Scanning Node Active</span>
            <span className="splash-live-status">Sensors: Active</span>
          </div>

          {/* Fullscreen Video scanner frame */}
          <div className="crew-camera-frame-sim" style={{ maxWidth: '384px', margin: 'auto', borderStyle: 'dashed', borderWidth: '2px', borderColor: '#FF7A00', aspectRatio: '1 / 1' }}>
            <div className="radar-wrapper animate-pulse">
              <div className="radar-core-logo" style={{ animationDuration: '4s' }}>
                <Cpu className="w-6 h-6 animate-spin" style={{ width: '24px', height: '24px' }} />
              </div>
            </div>
            
            <div className="animate-scanline"></div>

            <div className="absolute" style={{ bottom: '8px', left: '8px', right: '8px', padding: '8px', borderRadius: '8px', backgroundColor: 'rgba(0,0,0,0.85)', fontSize: '8px', textAlign: 'left', fontFamily: 'monospace' }}>
              <div style={{ color: '#22C55E', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="splash-live-dot"></span>
                <span>SYSTEM: Mapping structural displacement...</span>
              </div>
              <div style={{ color: '#9CA3AF', marginTop: '4px' }}>LiDAR array plotting volumetric model...</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', marginTop: '24px' }}>
            <h2 className="splash-title" style={{ fontSize: '20px', animation: 'radar-pulse 2s infinite' }}>Analyzing Road Surface...</h2>
            <p style={{ fontSize: '11px', color: '#9CA3AF', maxWidth: '256px' }}>Hold device steady while processing telemetry frames.</p>
          </div>

          <button 
            onClick={() => setAppState('citizen-dashboard')}
            className="btn-secondary-flat"
            style={{ maxWidth: '256px', margin: '32px auto 0', padding: '12px' }}
          >
            Cancel Scan
          </button>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: AI REPORTING FLOW - STEP 2 (AI DETECTED)
          ========================================== */}
      {appState === 'report-detect' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="splash-container"
        >
          <div className="splash-top-meta">
            <span className="splash-badge" style={{ borderColor: 'rgba(34,197,94,0.3)', backgroundColor: 'rgba(34,197,94,0.05)', color: '#22C55E' }}>AI Decision Complete</span>
            <span style={{ fontSize: '10px', color: '#9CA3AF', fontFamily: 'monospace' }}>Match: Pothole</span>
          </div>

          {/* AI Bounding Box overlay */}
          <div className="crew-camera-frame-sim" style={{ maxWidth: '384px', margin: 'auto', borderStyle: 'solid', borderWidth: '2px', borderColor: '#22C55E' }}>
            {/* The Bounding Box */}
            <div className="hero-bounding-box-ai" style={{ width: '192px', height: '128px', borderStyle: 'solid', borderColor: '#EF4444', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '8px' }}>
              <span style={{ backgroundColor: '#EF4444', color: 'white', fontSize: '8px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '2px', width: 'fit-content' }}>POTHOLE #1</span>
              <span style={{ color: '#EF4444', fontSize: '8px', fontWeight: 'bold', textAlign: 'right', display: 'block' }}>Depth: 12cm</span>
            </div>
            
            <div className="absolute" style={{ bottom: '8px', left: '8px', right: '8px', padding: '8px', borderRadius: '8px', backgroundColor: 'rgba(0,0,0,0.85)', fontSize: '8px', textAlign: 'left', fontFamily: 'monospace' }}>
              <div style={{ color: '#22C55E', fontWeight: 'bold' }}>✓ Core processing resolved</div>
              <div style={{ color: '#9CA3AF', marginTop: '4px' }}>Confidence Score: 94%</div>
            </div>
          </div>

          {/* AI detected statistics success card */}
          <div className="dispatch-selected-card" style={{ maxWidth: '384px', margin: '16px auto 0', textAlign: 'left' }}>
            <div className="ops-card-header" style={{ borderBottomColor: '#2D3748', paddingBottom: '8px' }}>
              <h3 className="ops-card-title" style={{ fontSize: '14px' }}>
                <Cpu className="w-4 h-4 text-[#FF7A00]" /> AI Volumetric Summary
              </h3>
              <span className="badge-pill-outline red">Critical</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '11px', marginTop: '12px' }}>
              <div style={{ borderBottom: '1px solid #2D3748', paddingBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9CA3AF' }}>Confidence</span>
                <span style={{ fontWeight: 'bold', color: 'white' }}>94%</span>
              </div>
              <div style={{ borderBottom: '1px solid #2D3748', paddingBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9CA3AF' }}>Surface</span>
                <span style={{ fontWeight: 'bold', color: 'white' }}>Broken Asphalt</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9CA3AF' }}>Depth</span>
                <span style={{ fontWeight: 'bold', color: '#F87171' }}>12 cm</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9CA3AF' }}>Diameter</span>
                <span style={{ fontWeight: 'bold', color: 'white' }}>84 cm</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '384px', margin: '24px auto 0' }}>
            <button 
              onClick={() => setAppState('report-scan')}
              className="btn-secondary-flat"
              style={{ flex: 1, padding: '12px' }}
            >
              Re-Scan
            </button>
            <button 
              onClick={() => setAppState('report-form')}
              className="btn-primary-glow"
              style={{ flex: 1, padding: '12px', justifyContent: 'center' }}
            >
              Confirm details
            </button>
          </div>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: AI REPORTING FLOW - STEP 3 (EDIT FORM)
          ========================================== */}
      {appState === 'report-form' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="audit-details-container"
        >
          <header className="audit-header">
            <button 
              onClick={() => setAppState('report-detect')}
              className="audit-btn-back"
            >
              <ChevronLeft className="w-5 h-5" style={{ width: '20px', height: '20px' }} /> Back
            </button>
            <span className="audit-header-title">File Incident Report</span>
            <span className="w-5"></span>
          </header>

          <main className="audit-main-content">
            
            <div className="audit-meta-summary-card" style={{ gap: '16px' }}>
              
              {/* Photo Field */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Captured Frame</label>
                <div className="hero-telemetry-card" style={{ height: '144px' }}>
                  <span className="absolute bg-[#FF7A00]" style={{ fontSize: '8px', color: 'white', padding: '2px 6px', borderRadius: '4px', top: '8px', left: '8px', fontWeight: 'bold' }}>AI Attachment Reference</span>
                  <div className="hero-bounding-box-ai"></div>
                  <span style={{ fontSize: '10px', color: '#6B7280', fontFamily: 'monospace' }}>Captured Frame Ingest</span>
                </div>
              </div>

              {/* GPS Field */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>GPS Coordinates</label>
                <input 
                  type="text" 
                  value={newReportGps}
                  readOnly 
                  style={{ backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', padding: '12px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', color: '#4B5563', width: '100%', outline: 'none' }}
                />
              </div>

              {/* Road Name Field */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Report Road Location</label>
                <input 
                  type="text" 
                  value={newReportRoadName} 
                  onChange={(e) => setNewReportRoadName(e.target.value)}
                  style={{ border: '1px solid #E5E7EB', padding: '12px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', color: '#1F2937', width: '100%', outline: 'none' }}
                />
              </div>

              {/* Severity selection */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Severity</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  {['low', 'medium', 'high', 'critical'].map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setNewReportSeverity(sev as any)}
                      style={{
                        padding: '10px 0',
                        borderRadius: '12px',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: newReportSeverity === sev ? '#FF7A00' : '#F3F4F6',
                        color: newReportSeverity === sev ? 'white' : '#4B5563',
                        transition: 'all 0.2s'
                      }}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Observations</label>
                <textarea 
                  value={newReportNotes}
                  onChange={(e) => setNewReportNotes(e.target.value)}
                  placeholder="Notes on layout or risk (e.g. left lane blocked)..."
                  style={{ border: '1px solid #E5E7EB', padding: '12px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', color: '#1F2937', width: '100%', outline: 'none', height: '80px', resize: 'none' }}
                />
              </div>

            </div>

            <button 
              onClick={handleReportSubmit}
              className="crew-btn-large-orange"
              style={{ marginTop: '8px' }}
            >
              Submit Report File
            </button>

          </main>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: AI REPORTING FLOW - STEP 4 (SUCCESS SCREEN)
          ========================================== */}
      {appState === 'report-success' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="splash-container"
        >
          <div className="splash-glow-accent-top" style={{ backgroundColor: '#22C55E' }}></div>
          <div className="w-5"></div>

          {/* Success Checkmark & Animation */}
          <div className="splash-main">
            <div className="modal-icon-success" style={{ width: '80px', height: '80px', marginBottom: '24px' }}>
              <Check className="w-10 h-10" strokeWidth={3} style={{ width: '40px', height: '40px' }} />
            </div>

            <h2 className="splash-title" style={{ fontSize: '24px' }}>
              Report Files Submitted
            </h2>
            <p className="splash-subtitle" style={{ marginBottom: '32px' }}>
              Municipal database ledger update compiled. Asset queue tracking active.
            </p>

            {/* AI Generated Reference ID Box */}
            <div className="dispatch-selected-card" style={{ width: '100%', maxWidth: '350px', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                <span style={{ color: '#9CA3AF' }}>Reference ID</span>
                <span style={{ fontWeight: 'bold', color: 'white', fontFamily: 'monospace' }}>{reportedPotholeId}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', borderTop: '1px solid #2D3748', paddingTop: '10px', marginTop: '10px' }}>
                <span style={{ color: '#9CA3AF' }}>Expected SLA Repair</span>
                <span style={{ fontWeight: 'bold', color: '#4ADE80' }}>18 Hours</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', borderTop: '1px solid #2D3748', paddingTop: '10px', marginTop: '10px' }}>
                <span style={{ color: '#9CA3AF' }}>Database Sync</span>
                <span style={{ fontWeight: 'bold', color: '#4ADE80', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Check className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} /> Block Confirmed
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => {
              setSelectedPotholeId(reportedPotholeId);
              setAppState('pothole-details');
            }}
            className="btn-primary-glow"
            style={{ maxWidth: '350px', margin: '32px auto 0', justifyContent: 'center' }}
          >
            Track Repair Progress
          </button>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: SUPERVISOR COMMAND CENTER
          ========================================== */}
      {appState === 'command-center' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="ops-container"
        >
          {/* Operations Header */}
          <header className="ops-header">
            <div className="ops-header-title-box">
              <div className="ops-logo-box" onClick={() => setAppState('splash')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" style={{ width: '20px', height: '20px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="ops-header-title">RoadPulse AI</h1>
                <span className="ops-header-tag">Operations Center</span>
              </div>
            </div>

            {/* Custom Tab Toggles */}
            <div className="ops-tabs-pill-box">
              <button 
                onClick={() => setCommandCenterTab('operations')}
                className={`ops-tab-btn ${commandCenterTab === 'operations' ? 'active' : ''}`}
              >
                Operations Queue
              </button>
              <button 
                onClick={() => setCommandCenterTab('analytics')}
                className={`ops-tab-btn ${commandCenterTab === 'analytics' ? 'active' : ''}`}
              >
                Predictive Analytics
              </button>
            </div>

            {/* Logout button */}
            <button 
              onClick={() => setAppState('splash')}
              className="ops-logout-btn"
            >
              <LogOut className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
            </button>
          </header>

          <main className="ops-main-content">

            {/* TAB VIEW: OPERATIONS QUEUE */}
            {commandCenterTab === 'operations' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
              >
                {/* 6 Large KPI Row */}
                <div className="kpi-row-grid">
                  {[
                    { label: 'Critical Open', val: potholes.filter(p => p.severity === 'critical' && p.status !== 'completed').length, color: 'red' },
                    { label: 'High Priority', val: potholes.filter(p => p.severity === 'high' && p.status !== 'completed').length, color: 'orange' },
                    { label: 'In Progress', val: potholes.filter(p => p.status === 'crew-assigned' || p.status === 'crew-en-route' || p.status === 'repair-in-progress').length, color: 'blue' },
                    { label: 'Completed Today', val: potholes.filter(p => p.status === 'completed').length, color: 'green' },
                    { label: 'Avg SLA Response', val: '4.2 Hrs', color: 'purple' },
                    { label: 'Prediction Accuracy', val: '96.8%', color: 'teal' }
                  ].map((kpi, idx) => (
                    <div key={idx} className="kpi-card">
                      <span className="kpi-label">{kpi.label}</span>
                      <span className={`kpi-value ${kpi.color}`}>{kpi.val}</span>
                    </div>
                  ))}
                </div>

                {/* AI Prediction Scrolling banner */}
                <div className="ops-ticker-banner">
                  <span className="ticker-tag">AI Prediction Alert</span>
                  <div className="ticker-track">
                    <div className="ticker-content">
                      ⚠️ Dwarka Sector 12 Main Rd: 87% pothole probability within 7 days. • ⚠️ Sector C Vasant Kunj: 76% high-severity spike.
                    </div>
                  </div>
                </div>

                {/* Interactive Heatmap & GIS Mapping simulator */}
                <div className="ops-layout-split">
                  {/* Left: GIS Map simulator */}
                  <div className="ops-split-left-main">
                    <div className="ops-card-header">
                      <h3 className="ops-card-title">
                        <MapIcon className="w-5 h-5 text-[#FF7A00]" style={{ width: '20px', height: '20px' }} /> Integrated GIS Telemetry Layout
                      </h3>
                      <span className="badge-pill-outline red" style={{ border: 'none', backgroundColor: 'rgba(239, 68, 68, 0.15)' }}>3 Critical Sectors</span>
                    </div>

                    {/* Vector mapping simulation */}
                    {/* Real Interactive Map Canvas */}
                    <div 
                      ref={supervisorMapContainerRef}
                      className="ops-gis-sim-box"
                      style={{ width: '100%', height: '100%', zIndex: 1, position: 'relative' }}
                    />
                  </div>

                  {/* Right: Predictive Health Score & Alerts */}
                  <div className="ops-split-right-side">
                    <div className="ops-card-header" style={{ borderBottomColor: '#2D3748' }}>
                      <h3 className="ops-card-title">
                        <Activity className="w-5 h-5 text-[#FF7A00]" style={{ width: '20px', height: '20px' }} /> Road Quality Health Index
                      </h3>
                    </div>

                    {/* Quality gauge circular indicator */}
                    <div className="gauge-circle-container">
                      <div className="gauge-svg-box">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                          <circle cx="50" cy="50" r="40" stroke="rgba(255,122,0,0.05)" strokeWidth="8" fill="transparent" />
                          <circle cx="50" cy="50" r="40" stroke="#FF7A00" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset="32.6" />
                        </svg>
                        <div className="gauge-value-text">
                          <span className="gauge-number">87</span>
                          <span className="gauge-label">Excellent</span>
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '16px', textAlign: 'center', fontWeight: '300' }}>Municipal index determined by LiDAR displacement telemetry scans.</span>
                    </div>

                    <div style={{ borderTop: '1px solid #2D3748', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#9CA3AF' }}>
                      <span>Monitored Highways</span>
                      <span style={{ fontWeight: 'bold', color: 'white' }}>412 Km</span>
                    </div>
                  </div>
                </div>

                {/* Priority Queue Table */}
                <div className="ops-queue-card">
                  
                  {/* Title & Live Interactive Filter Bar */}
                  <div className="ops-queue-header">
                    <h3 className="ops-card-title">
                      <FileText className="w-5 h-5 text-[#FF7A00]" style={{ width: '20px', height: '20px' }} /> Municipal Work Dispatch Queue
                    </h3>
                    
                    <div className="ops-filters-flex">
                      <div className="ops-search-box">
                        <Search className="w-3.5 h-3.5" style={{ width: '14px', height: '14px', color: '#6B7280' }} />
                        <input 
                          type="text" 
                          placeholder="Search Road..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      
                      <select 
                        value={filterWard}
                        onChange={(e) => setFilterWard(e.target.value)}
                        className="ops-select-filter"
                      >
                        <option value="All">All Wards</option>
                        <option value="Ward 12 (Dwarka)">Ward 12 (Dwarka)</option>
                        <option value="Ward 3 (CP)">Ward 3 (CP)</option>
                        <option value="Ward 8 (Safdarjung)">Ward 8 (Safdarjung)</option>
                      </select>

                      <select 
                        value={filterSeverity}
                        onChange={(e) => setFilterSeverity(e.target.value)}
                        className="ops-select-filter"
                      >
                        <option value="All">All Severities</option>
                        <option value="critical">Critical</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                  </div>

                  {/* The Data Table */}
                  <div className="ops-table-wrapper">
                    <table className="ops-table">
                      <thead>
                        <tr>
                          <th>Photo Reference</th>
                          <th>Location / ID</th>
                          <th>Severity</th>
                          <th>Traffic Vol</th>
                          <th>Accident Risk</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {potholes
                          .filter(p => {
                            if (filterWard !== 'All' && p.ward !== filterWard) return false;
                            if (filterSeverity !== 'All' && p.severity !== filterSeverity) return false;
                            if (searchQuery && !p.roadName.toLowerCase().includes(searchQuery.toLowerCase()) && !p.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;
                            return true;
                          })
                          .map((p) => (
                            <tr key={p.id} className="ops-table-row-hover">
                              {/* Photo Thumbnail */}
                              <td>
                                <div className="table-thumbnail">
                                  Captured Frame
                                </div>
                              </td>
                              
                              {/* Location / ID */}
                              <td>
                                <div className="table-loc-flex">
                                  <span className="table-loc-road">{p.roadName}</span>
                                  <span className="table-loc-sub">{p.id} • {p.ward}</span>
                                </div>
                              </td>

                              {/* Severity badge */}
                              <td>
                                <span className={`badge-pill-outline ${p.severity === 'critical' ? 'red' : 'orange'}`}>
                                  {p.severity}
                                </span>
                              </td>

                              {/* Traffic volume */}
                              <td style={{ color: '#D1D5DB' }}>
                                {p.severity === 'critical' ? 'Heavy Peak' : 'Moderate'}
                              </td>

                              {/* Accident Risk */}
                              <td style={{ fontWeight: 'bold', color: '#F87171' }}>
                                {p.severity === 'critical' ? 'High Risk' : 'Medium'}
                              </td>

                              {/* Life Cycle State Info */}
                              <td>
                                <span className={`badge-status-dot ${p.status === 'completed' ? 'green' : p.status === 'ai-verification' ? 'indigo' : 'amber'}`}>
                                  {p.status.replace('-', ' ')}
                                </span>
                              </td>

                              {/* Action buttons */}
                              <td>
                                <div className="table-actions-flex">
                                  {p.status === 'reported' && (
                                    <button 
                                      onClick={() => {
                                        setSelectedPotholeId(p.id);
                                        setAppState('dispatch-management');
                                      }}
                                      className="btn-table-action-orange"
                                    >
                                      Dispatch Crew
                                    </button>
                                  )}
                                  
                                  {p.status === 'ai-verification' && (
                                    <button 
                                      onClick={() => {
                                        setSelectedPotholeId(p.id);
                                        setAppState('ai-verification');
                                      }}
                                      className="btn-table-action-indigo"
                                    >
                                      AI Audit File
                                    </button>
                                  )}

                                  {p.status === 'completed' && (
                                    <span className="btn-table-action-dark" style={{ cursor: 'default' }}>
                                      Closed
                                    </span>
                                  )}
                                  
                                  {p.status !== 'completed' && p.status !== 'reported' && p.status !== 'ai-verification' && (
                                    <button 
                                      onClick={() => {
                                        setSelectedPotholeId(p.id);
                                        setAppState('pothole-details');
                                      }}
                                      className="btn-table-action-dark"
                                    >
                                      Track Live
                                    </button>
                                  )}

                                  <button 
                                    onClick={() => {
                                      setPotholes(prev => prev.filter(item => item.id !== p.id));
                                    }}
                                    className="btn-icon-danger"
                                  >
                                    <X className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB VIEW: PREDICTIVE ANALYTICS */}
            {commandCenterTab === 'analytics' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
              >
                <div className="analytics-title-flex">
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Predictive Maintenance System</h2>
                    <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px' }}>Proactive budget planning and structural degradation charts</p>
                  </div>
                  
                  <div className="analytics-live-tag">
                    <span className="splash-live-dot" style={{ backgroundColor: '#22C55E' }}></span> ML Pipeline Online
                  </div>
                </div>

                {/* Score, Heatmap Grid */}
                <div className="analytics-grid-row">
                  {/* Road Health Card */}
                  <div className="ops-split-right-side" style={{ minHeight: 'auto', padding: '24px' }}>
                    <div className="ops-card-header" style={{ borderBottomColor: '#2D3748' }}>
                      <h3 className="ops-card-title" style={{ fontSize: '13px' }}>Road Health Score</h3>
                    </div>

                    <div className="gauge-circle-container">
                      <div className="gauge-svg-box">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                          <circle cx="50" cy="50" r="40" stroke="rgba(255,122,0,0.05)" strokeWidth="6" fill="transparent" />
                          <circle cx="50" cy="50" r="40" stroke="#FF7A00" strokeWidth="6" fill="transparent" strokeDasharray="251.2" strokeDashoffset="32.6" />
                        </svg>
                        <div className="gauge-value-text">
                          <span className="gauge-number" style={{ fontSize: '24px' }}>87/100</span>
                          <span className="gauge-label">Excellent</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #2D3748', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9CA3AF' }}>
                      <span>SLA SLA Target &gt; 80</span>
                      <span style={{ color: '#4ADE80', fontWeight: 'bold' }}>✓ target reached</span>
                    </div>
                  </div>

                  {/* Risk Heatmap Simulation grid */}
                  <div className="ops-split-left-main" style={{ minHeight: 'auto', gridColumn: 'auto', padding: '24px' }}>
                    <div className="ops-card-header" style={{ borderBottomColor: '#2D3748' }}>
                      <h3 className="ops-card-title" style={{ fontSize: '13px' }}>Risk Matrix Grid Map</h3>
                    </div>

                    {/* Simulation Risk Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', fontSize: '9px', fontWeight: 'bold', color: 'white', marginTop: '12px' }}>
                      <div style={{ padding: '8px', backgroundColor: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', textAlign: 'center' }}>High Risk<br/>Dwarka</div>
                      <div style={{ padding: '8px', backgroundColor: 'rgba(251, 146, 60, 0.1)', border: '1px solid rgba(251, 146, 60, 0.2)', borderRadius: '8px', textAlign: 'center' }}>Med Risk<br/>Vasant K</div>
                      <div style={{ padding: '8px', backgroundColor: 'rgba(34, 197, 94, 0.05)', border: '1px solid rgba(34, 197, 94, 0.15)', borderRadius: '8px', textAlign: 'center' }}>Low Risk<br/>CP Inner</div>
                      <div style={{ padding: '8px', backgroundColor: 'rgba(34, 197, 94, 0.05)', border: '1px solid rgba(34, 197, 94, 0.15)', borderRadius: '8px', textAlign: 'center' }}>Low Risk<br/>Safdarj</div>
                    </div>
                  </div>

                  {/* Prediction confidence gauge */}
                  <div className="ops-split-right-side" style={{ minHeight: 'auto', padding: '24px' }}>
                    <div className="ops-card-header" style={{ borderBottomColor: '#2D3748' }}>
                      <h3 className="ops-card-title" style={{ fontSize: '13px' }}>Model Confidence</h3>
                    </div>

                    <div className="gauge-circle-container">
                      <div className="gauge-svg-box">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                          <circle cx="50" cy="50" r="40" stroke="rgba(34,197,94,0.05)" strokeWidth="6" fill="transparent" />
                          <circle cx="50" cy="50" r="40" stroke="#22C55E" strokeWidth="6" fill="transparent" strokeDasharray="251.2" strokeDashoffset="9" />
                        </svg>
                        <div className="gauge-value-text">
                          <span className="gauge-number" style={{ fontSize: '24px' }}>96.4%</span>
                          <span className="gauge-label" style={{ color: '#4ADE80' }}>Verif</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #2D3748', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9CA3AF' }}>
                      <span>Model ID: LidarV4</span>
                      <span>Verified: Municipal</span>
                    </div>
                  </div>
                </div>

                {/* AI Insights Card */}
                <div className="analytics-card-proactive">
                  <div className="analytics-card-glow-bg"></div>
                  
                  <div className="analytics-card-title-flex">
                    <Sparkles className="w-5 h-5 text-[#FF7A00]" style={{ width: '20px', height: '20px' }} />
                    <h3 className="ops-card-title" style={{ fontSize: '13px', color: '#FF7A00' }}>AI Predictive Proactive Insight</h3>
                  </div>

                  <p className="analytics-card-headline">
                    Dwarka Sector 12 has an <span style={{ fontWeight: 'bold', color: 'white' }}>84% probability of pothole formation</span> during the upcoming monsoon cycle.
                  </p>
                  
                  <div className="analytics-card-meta-list">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><AlertTriangle className="w-4 h-4 text-orange-400" /> Proactive Pre-Sealing Required</span>
                    <span style={{ color: '#4ADE80', backgroundColor: 'rgba(34, 197, 94, 0.1)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(34, 197, 94, 0.2)', width: 'fit-content' }}>Aggregated Net Savings: ₹9.4 Lakh in response overheads</span>
                  </div>
                </div>

                {/* Degradation Line Graph & Budget Tool */}
                <div className="analytics-chart-split">
                  
                  {/* Degradation Graph Custom SVG */}
                  <div className="analytics-chart-card">
                    <div className="ops-card-header" style={{ borderBottomColor: '#2D3748' }}>
                      <h3 className="ops-card-title" style={{ fontSize: '13px' }}>Structural Degradation Rate</h3>
                    </div>

                    <div className="chart-svg-wrapper">
                      <div className="gis-grid-overlay"></div>
                      
                      <svg style={{ width: '100%', height: '100%', position: 'relative' }} viewBox="0 0 400 150">
                        {/* Red Line: Without Maintenance */}
                        <path d="M 10 20 Q 150 40 200 90 T 390 140" fill="none" stroke="#EF4444" strokeWidth="3.5" opacity="0.8" />
                        {/* Green Line: With Proactive Maintenance */}
                        <path d="M 10 20 Q 150 22 250 25 T 390 30" fill="none" stroke="#22C55E" strokeWidth="3.5" opacity="0.8" />
                        
                        <text x="20" y="55" fill="#EF4444" fontSize="8" fontWeight="bold">Without Proactive Patching</text>
                        <text x="180" y="20" fill="#22C55E" fontSize="8" fontWeight="bold">With Proactive AI Patching</text>
                        
                        <line x1="10" y1="10" x2="10" y2="140" stroke="#475569" strokeWidth="1.5" />
                        <line x1="10" y1="140" x2="390" y2="140" stroke="#475569" strokeWidth="1.5" />
                      </svg>

                      <div className="chart-axis-label-x">
                        X-Axis: Years (1-5)
                      </div>
                    </div>
                  </div>

                  {/* Budget recommendation & cost comparison tool */}
                  <div className="analytics-chart-card">
                    <div className="ops-card-header" style={{ borderBottomColor: '#2D3748' }}>
                      <h3 className="ops-card-title" style={{ fontSize: '13px' }}>Comparative Municipal Budgets</h3>
                    </div>

                    <div className="budget-bars-list">
                      <div className="budget-bar-item">
                        <div className="budget-bar-label-flex">
                          <span>Reactive Repair Mode</span>
                          <span className="red">₹4.8 Cr</span>
                        </div>
                        <div className="budget-bar-track">
                          <div className="budget-bar-fill red" style={{ width: '100%' }}></div>
                        </div>
                      </div>

                      <div className="budget-bar-item">
                        <div className="budget-bar-label-flex">
                          <span>Preventative AI Patching</span>
                          <span className="green">₹1.2 Cr</span>
                        </div>
                        <div className="budget-bar-track">
                          <div className="budget-bar-fill green" style={{ width: '25%' }}></div>
                        </div>
                      </div>

                      <div className="budget-bar-item" style={{ borderTop: '1px solid #2D3748', paddingTop: '12px', marginTop: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 'bold', color: 'white', alignItems: 'center' }}>
                          <span>Proactive Net Capital Saved</span>
                          <span style={{ color: '#FF7A00', backgroundColor: 'rgba(255, 122, 0, 0.1)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(255, 122, 0, 0.2)' }}>₹3.6 Cr Saved (75% ROI)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </main>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: DISPATCH MANAGEMENT PAGE (Supervisor flow)
          ========================================== */}
      {appState === 'dispatch-management' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="ops-container"
        >
          {/* Header */}
          <header className="ops-header">
            <button 
              onClick={() => setAppState('command-center')}
              className="ops-logout-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold', padding: '6px 12px' }}
            >
              <ChevronLeft className="w-5 h-5" style={{ width: '20px', height: '20px' }} /> Back to Queue
            </button>
            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>Dispatch Controller</span>
            <span className="w-5"></span>
          </header>

          <main className="ops-main-content" style={{ maxWidth: '512px', padding: '16px' }}>
            
            {/* Selected Pothole Info Summary card */}
            <div className="dispatch-selected-card">
              <div className="ops-card-header" style={{ borderBottomColor: '#2D3748', paddingBottom: '8px' }}>
                <div>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#6B7280', letterSpacing: '0.05em' }}>{selectedPothole.id}</span>
                  <h3 className="ops-card-title" style={{ fontSize: '15px' }}>{selectedPothole.roadName}</h3>
                  <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>{selectedPothole.gps}</p>
                </div>
                <span className="badge-pill-outline red">{selectedPothole.severity}</span>
              </div>
              
              <div className="dispatch-material-flex">
                <div className="dispatch-thumb-box">
                  Telemetry Image
                </div>
                <div style={{ flex: 1, fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#FF7A00', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Materials Required</span>
                  <span style={{ color: '#D1D5DB' }}>Cold-mix asphalt patch bags, bitumen emulsion tack, tamper compaction, edge sealant.</span>
                </div>
              </div>
            </div>

            {/* Nearby Available Crews Section */}
            <div className="dispatch-crews-section-flex" style={{ marginTop: '16px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Available Crew Dispatches</h4>
              
              {MOCK_CREWS.map((crew) => (
                <div 
                  key={crew.id}
                  onClick={() => setSelectedCrewId(crew.id)}
                  className={`dispatch-crew-option-card ${selectedCrewId === crew.id ? 'selected' : ''}`}
                >
                  <div className="dispatch-crew-left">
                    <div className="dispatch-crew-icon-box">
                      <HardHat className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
                    </div>
                    <div>
                      <h5 style={{ fontSize: '13px', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {crew.name}
                        {crew.recommended && (
                          <span className="dispatch-crew-rec-badge">AI Suggested</span>
                        )}
                      </h5>
                      <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>Leader: {crew.leader} • Vehicle: {crew.vehicle}</p>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'white', display: 'block' }}>ETA: {crew.etaMinutes}m</span>
                    <span style={{ fontSize: '10px', color: '#6B7280', display: 'block', marginTop: '2px' }}>{crew.distanceMiles} mi</span>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={handleConfirmDispatch}
              className="crew-btn-large-orange"
              style={{ marginTop: '24px' }}
            >
              Confirm Dispatch (Send SMS + GPS Link)
            </button>

          </main>

          {/* Dispatch SMS Confirmation Modal overlay */}
          <AnimatePresence>
            {isDispatchModalOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="modal-overlay"
              >
                <motion.div 
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="modal-card"
                >
                  <div className="modal-icon-success">
                    <Check className="w-8 h-8" strokeWidth={2.5} style={{ width: '32px', height: '32px' }} />
                  </div>
                  
                  <div>
                    <h3 className="ops-card-title" style={{ fontSize: '16px', justifyContent: 'center' }}>Dispatch Dispatched</h3>
                    <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '6px' }}>Job order and GPS tracking reference successfully sent to Crew Delta.</p>
                  </div>

                  <div className="modal-details-box">
                    <div className="modal-details-row">
                      <span className="modal-details-label">Assigned Unit</span>
                      <span className="modal-details-value-green">Crew Delta</span>
                    </div>
                    <div className="modal-details-row" style={{ borderTop: '1px solid #1F2937', paddingTop: '8px', marginTop: '4px' }}>
                      <span className="modal-details-label">Est. Arrival</span>
                      <span className="modal-details-value-orange">12 Minutes</span>
                    </div>
                  </div>

                  <button 
                    onClick={completeDispatchFlow}
                    className="crew-btn-large-orange"
                    style={{ padding: '12px', fontSize: '12px' }}
                  >
                    Done & Return to Queue
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: CREW MOBILE PORTAL
          ========================================== */}
      {appState === 'crew-portal' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="crew-container"
        >
          {/* Top Bar for outdoor workers */}
          <header className="crew-header">
            <div className="crew-header-left">
              <HardHat className="w-6 h-6 text-[#FF7A00]" style={{ width: '24px', height: '24px' }} />
              <div>
                <h1 className="crew-header-title">Crew Portal</h1>
                <span className="crew-header-tag-active">Delta Dispatch</span>
              </div>
            </div>

            <div className="crew-header-right">
              <span className="crew-offline-badge">
                Offline Mode Active
              </span>
              <button 
                onClick={() => setAppState('splash')}
                className="crew-logout-btn"
              >
                <LogOut className="w-5 h-5" style={{ width: '20px', height: '20px' }} />
              </button>
            </div>
          </header>

          <main className="crew-main-content">
            
            {/* Today's Jobs List view */}
            {crewJobStep === 'list' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div className="crew-jobs-header-flex">
                  <h3 className="crew-jobs-headline">Today's Repair Orders</h3>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#FF7A00' }}>1 Active dispatch</span>
                </div>

                {/* Main touch card for crew workers */}
                {potholes.filter(p => p.status === 'crew-assigned' || p.status === 'ai-verification').map((p) => (
                  <div key={p.id} className="crew-job-card-touch">
                    <div className="map-details-header">
                      <div>
                        <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', fontFamily: 'monospace', letterSpacing: '0.05em' }}>{p.id}</span>
                        <h4 className="crew-desc-name" style={{ fontSize: '16px', marginTop: '2px' }}>{p.roadName}</h4>
                        <p style={{ fontSize: '11px', color: '#6B7280', marginTop: '4px' }}>{p.gps} • {p.ward}</p>
                      </div>
                      <span className="badge-status red" style={{ fontSize: '8px' }}>{p.severity}</span>
                    </div>

                    <div className="crew-job-details-box-min">
                      <div className="crew-job-details-row">
                        <span className="crew-job-details-label">AI Diameter</span>
                        <span className="crew-job-details-value">{p.diameterCm} cm</span>
                      </div>
                      <div className="crew-job-details-row">
                        <span className="crew-job-details-label">AI Depth</span>
                        <span className="crew-job-details-value red">{p.depthCm} cm</span>
                      </div>
                      <div className="crew-job-details-notes-block" style={{ borderTop: '1px solid #E5E7EB', paddingTop: '8px', marginTop: '6px' }}>
                        <span className="crew-job-details-label" style={{ display: 'block', marginBottom: '4px', fontSize: '10px' }}>Observations Notes</span>
                        <p className="crew-job-details-text" style={{ fontSize: '12px', fontWeight: '500', color: '#4B5563', lineHeight: '1.4' }}>
                          {p.notes || 'None'}
                        </p>
                      </div>
                    </div>

                    {/* Massive glove-friendly CTA action buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <button 
                        onClick={() => alert(`Offline navigation map loaded to ${p.roadName}`)}
                        className="crew-btn-large-orange"
                      >
                        <Navigation className="w-5 h-5 fill-white" style={{ width: '20px', height: '20px' }} /> Start Route (Navigate)
                      </button>

                      <button 
                        onClick={() => {
                          setCrewActiveJobId(p.id);
                          setCrewJobStep('arrived');
                        }}
                        className="crew-btn-large-dark"
                      >
                        Mark Arrived at Site
                      </button>
                    </div>
                  </div>
                ))}

                {potholes.filter(p => p.status === 'crew-assigned' || p.status === 'ai-verification').length === 0 && (
                  <div className="crew-job-card-touch" style={{ textAlign: 'center', padding: '32px', color: '#9CA3AF', fontSize: '13px' }}>
                    No pending dispatches found. Offline sync check passed.
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP: ARRIVED (Before photo uploading option) */}
            {crewJobStep === 'arrived' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="crew-sim-upload-box"
              >
                <div>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Step 1 of 3</span>
                  <h3 className="crew-desc-name" style={{ fontSize: '16px', marginTop: '2px' }}>Upload Before Photo</h3>
                  <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '4px' }}>Capture pre-sealing photo to verify dimensions.</p>
                </div>

                {/* Simulated photo upload frame */}
                <div className="crew-camera-frame-sim">
                  {isUploading ? (
                    <div className="crew-uploading-overlay-box">
                      <div className="crew-uploading-spinner"></div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#374151' }}>Simulating Image Scan...</span>
                      <span style={{ fontSize: '9px', color: '#9CA3AF', fontFamily: 'monospace', marginTop: '4px' }}>{uploadProgress}% Uploaded</span>
                    </div>
                  ) : (
                    <button 
                      onClick={() => startPhotoUpload('checklist')}
                      className="crew-camera-btn-trigger"
                    >
                      <Camera className="w-10 h-10 text-gray-400" style={{ width: '40px', height: '40px' }} />
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#374151' }}>Capture Incident Photo</span>
                      <span style={{ fontSize: '9px', color: '#9CA3AF' }}>Simulate Camera Scan</span>
                    </button>
                  )}
                </div>

                <button 
                  onClick={() => setCrewJobStep('list')}
                  className="crew-btn-large-dark"
                  style={{ padding: '12px' }}
                >
                  Go Back
                </button>
              </motion.div>
            )}

            {/* STEP: CHECKLIST (Materials and notes checklist) */}
            {crewJobStep === 'checklist' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="crew-sim-job-form-card"
              >
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Step 2 of 3</span>
                  <h3 className="crew-desc-name" style={{ fontSize: '16px', marginTop: '2px' }}>Job Logging Details</h3>
                </div>

                {/* Materials list checkboxes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Materials Used</label>
                  {['Cold Mix Asphalt (4 Bags)', 'Bitumen Emulsion Binder', 'Tamper Compacted', 'Joint Edge Sealant'].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="crew-checklist-item-btn"
                    >
                      <span>{item}</span>
                      <Check className="w-4 h-4 text-green-500" style={{ width: '16px', height: '16px' }} />
                    </button>
                  ))}
                </div>

                {/* Time spent */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Repair Time</label>
                  <div className="crew-segmented-dials-4">
                    {['15m', '30m', '45m', '1h+'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        className="btn-segmented-dial"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Predefined quick notes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Job Notes tag</label>
                  <div className="crew-grid-2-notes">
                    <button type="button" className="btn-notes-tag-crew">Standard Patch</button>
                    <button type="button" className="btn-notes-tag-crew">Leveled Complete</button>
                  </div>
                </div>

                <div className="crew-job-flex-actions">
                  <button 
                    onClick={() => setCrewJobStep('arrived')}
                    className="crew-btn-large-dark"
                    style={{ flex: 1, padding: '12px' }}
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => setCrewJobStep('after-uploading')}
                    className="crew-btn-large-orange"
                    style={{ flex: 1, padding: '12px' }}
                  >
                    Next Step
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP: AFTER PHOTO UPLOAD */}
            {crewJobStep === 'after-uploading' && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="crew-sim-upload-box"
              >
                <div>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' }}>Step 3 of 3</span>
                  <h3 className="crew-desc-name" style={{ fontSize: '16px', marginTop: '2px' }}>Upload After Photo</h3>
                  <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '4px' }}>Scan sealed surface alignment. AI verification triggers automatically.</p>
                </div>

                <div className="crew-camera-frame-sim">
                  {isUploading ? (
                    <div className="crew-uploading-overlay-box">
                      <div className="crew-uploading-spinner"></div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#374151' }}>Simulating Image Scan...</span>
                      <span style={{ fontSize: '9px', color: '#9CA3AF', fontFamily: 'monospace', marginTop: '4px' }}>{uploadProgress}% Uploaded</span>
                    </div>
                  ) : (
                    <button 
                      onClick={() => startPhotoUpload('completed-summary')}
                      className="crew-camera-btn-trigger"
                    >
                      <Camera className="w-10 h-10 text-gray-400" style={{ width: '40px', height: '40px' }} />
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#374151' }}>Capture Repaired Pavement</span>
                      <span style={{ fontSize: '9px', color: '#9CA3AF' }}>Simulate Camera Scan</span>
                    </button>
                  )}
                </div>

                <button 
                  onClick={() => setCrewJobStep('checklist')}
                  className="crew-btn-large-dark"
                  style={{ padding: '12px' }}
                >
                  Go Back
                </button>
              </motion.div>
            )}

            {/* STEP: JOB COMPLETED SUMMARY */}
            {crewJobStep === 'completed-summary' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="crew-job-done-summary-card"
              >
                <div className="crew-circle-checkmark-success">
                  <Check className="w-8 h-8" strokeWidth={3} style={{ width: '32px', height: '32px' }} />
                </div>

                <div>
                  <h3 className="crew-desc-name" style={{ fontSize: '16px' }}>Repair Sync Complete</h3>
                  <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '4px' }}>Telemetry packet stored to local offline ledger buffers.</p>
                </div>

                <div className="crew-job-details-box-min" style={{ width: '100%' }}>
                  <div className="crew-job-details-row">
                    <span className="crew-job-details-label">Sync Buffer</span>
                    <span className="crew-job-details-value" style={{ color: '#22C55E' }}>Synced & Buffered</span>
                  </div>
                  <div className="crew-job-details-row" style={{ borderTop: '1px solid #E5E7EB', paddingTop: '6px', marginTop: '4px' }}>
                    <span className="crew-job-details-label">Audit Status</span>
                    <span className="crew-job-details-value">Awaiting AI Verif</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setPotholes(prev => prev.map(p => {
                      if (p.id === crewActiveJobId) {
                        return {
                          ...p,
                          status: 'ai-verification',
                          history: [
                            { time: 'Just Now', event: 'Crew Delta completed repair. Sync buffered.', actor: 'Crew Delta' },
                            ...p.history
                          ]
                        };
                      }
                      return p;
                    }));
                    setCrewJobStep('list');
                  }}
                  className="crew-btn-sync-finalize"
                >
                  Finalize & Dispatch Sync
                </button>
              </motion.div>
            )}

          </main>
        </motion.div>
      )}

      {/* ==========================================
          VIEW: SUPERVISOR AI VERIFICATION PAGE
          ========================================== */}
      {appState === 'ai-verification' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="ops-container"
        >
          {/* Header */}
          <header className="ops-header">
            <button 
              onClick={() => setAppState('command-center')}
              className="ops-logout-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold', padding: '6px 12px' }}
            >
              <ChevronLeft className="w-5 h-5" style={{ width: '20px', height: '20px' }} /> Back to Queue
            </button>
            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>AI Quality Audit Ledger</span>
            <span className="w-5"></span>
          </header>

          <main className="ops-main-content" style={{ maxWidth: '512px', padding: '16px' }}>
            
            {/* Meta summary card */}
            <div className="dispatch-selected-card">
              <span style={{ fontSize: '9px', fontWeight: 'bold', color: '#FF7A00', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Audit Target ID</span>
              <h3 className="ops-card-title" style={{ fontSize: '16px', color: 'white' }}>{selectedPothole.roadName} ({selectedPothole.id})</h3>
              <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>Audit log triggered from Crew Delta completion dispatch.</p>
            </div>

            {/* Large Before-After Image Slider */}
            <div className="dispatch-selected-card" style={{ marginTop: '16px' }}>
              <div className="ops-card-header" style={{ borderBottomColor: '#2D3748', paddingBottom: '8px' }}>
                <span style={{ fontSize: '10px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quality Slider Scan</span>
                <span className="badge-pill-outline" style={{ backgroundColor: 'rgba(34,197,94,0.15)', color: '#4ADE80', border: 'none' }}>91% Pass</span>
              </div>

              {/* Slider Component */}
              <div 
                ref={sliderRef}
                onTouchMove={handleSliderTouchMove}
                className="slider-container"
                style={{ width: '100%', height: '192px', borderRadius: '12px', backgroundColor: '#030712', border: '1px solid #1F2937', marginTop: '12px' }}
              >
                {/* Before state (underlayer) */}
                <div 
                  className="slider-before" 
                  style={{ 
                    backgroundImage: `url(/pothole_before.png)`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <div style={{ padding: '6px 12px', border: '1px solid rgba(239,68,68,0.5)', borderRadius: '4px', opacity: 0.9, backgroundColor: 'rgba(239, 68, 68, 0.85)', color: 'white', fontSize: '9px', fontWeight: 'bold', zIndex: 10 }}>
                    FAULTED BEFORE
                  </div>
                </div>

                {/* After state (clipped overlayer) */}
                <div 
                  className="slider-after" 
                  style={{ 
                    backgroundImage: `url(/pothole_after.png)`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    clipPath: `inset(0 0 0 ${sliderPos}%)`
                  }}
                >
                  <div style={{ padding: '6px 12px', border: '1px solid rgba(34,197,94,0.5)', borderRadius: '4px', opacity: 0.9, backgroundColor: 'rgba(34, 197, 94, 0.85)', color: 'white', fontSize: '9px', fontWeight: 'bold', zIndex: 10 }}>
                    SEALED AFTER
                  </div>
                </div>

                {/* Handle line */}
                <div 
                  className="slider-handle"
                  style={{ left: `${sliderPos}%` }}
                  onMouseDown={handleSliderMouseDown}
                >
                  <div className="slider-handle-button">
                    ↔
                  </div>
                </div>
              </div>

              <span style={{ fontSize: '9px', color: '#6B7280', textAlign: 'center', display: 'block' }}>Drag handle left/right to check level alignment</span>
            </div>

            {/* Circular score animation + progress metrics */}
            <div className="dispatch-selected-card" style={{ marginTop: '16px' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* Circular indicator */}
                <div className="gauge-svg-box" style={{ width: '80px', height: '80px' }}>
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="40" stroke="rgba(34,197,94,0.05)" strokeWidth="8" fill="transparent" />
                    <circle cx="50" cy="50" r="40" stroke="#22C55E" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset="22.6" />
                  </svg>
                  <div className="gauge-value-text">
                    <span className="gauge-number" style={{ fontSize: '20px' }}>91%</span>
                    <span className="gauge-label" style={{ fontSize: '8px' }}>Pass</span>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: 'white' }}>AI Quality Verdict Score</h4>
                  <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>Asset scan variables matched within acceptable bounds.</p>
                </div>
              </div>

              {/* Progress metrics bars */}
              {selectedPothole.metrics && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid #2D3748', paddingTop: '16px', fontSize: '11px', color: '#D1D5DB', marginTop: '4px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Surface Smoothness</span>
                      <span style={{ fontWeight: 'bold' }}>{selectedPothole.metrics.surfaceSmoothness}%</span>
                    </div>
                    <div className="budget-bar-track">
                      <div className="budget-bar-fill green" style={{ width: `${selectedPothole.metrics.surfaceSmoothness}%` }}></div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Crack Sealing</span>
                      <span style={{ fontWeight: 'bold' }}>{selectedPothole.metrics.crackDetection}%</span>
                    </div>
                    <div className="budget-bar-track">
                      <div className="budget-bar-fill green" style={{ width: `${selectedPothole.metrics.crackDetection}%` }}></div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Water Pooling Protection</span>
                      <span style={{ fontWeight: 'bold' }}>{selectedPothole.metrics.waterPooling}%</span>
                    </div>
                    <div className="budget-bar-track">
                      <div className="budget-bar-fill green" style={{ width: `${selectedPothole.metrics.waterPooling}%` }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Supervisor approval section CTAs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
              <button 
                onClick={handleApproveRepair}
                className="crew-btn-large-orange"
                style={{ backgroundColor: '#16A34A' }}
              >
                Approve Repair (Release Block)
              </button>
              
              <button 
                onClick={handleReworkRequest}
                className="crew-btn-large-dark"
                style={{ color: '#F87171', borderColor: 'rgba(239, 68, 68, 0.2)' }}
              >
                Request Rework Order
              </button>
            </div>

          </main>

          {/* Verification Final Complete Modal popup overlay */}
          <AnimatePresence>
            {isVerificationModalOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="modal-overlay"
              >
                <motion.div 
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="modal-card"
                >
                  <div className="modal-icon-success">
                    <CheckCircle2 className="w-8 h-8" strokeWidth={2.5} style={{ width: '32px', height: '32px' }} />
                  </div>
                  
                  <div>
                    <h3 className="ops-card-title" style={{ fontSize: '16px', justifyContent: 'center' }}>Ledger Updated</h3>
                    <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '6px' }}>Municipal GIS database reference registers successfully synchronized.</p>
                  </div>

                  {/* Citizen alert preview */}
                  <div className="modal-details-box">
                    <span className="badge-pill-outline orange" style={{ fontSize: '7px', width: 'fit-content', border: 'none', backgroundColor: '#FF7A00', color: 'white' }}>SMS Alert Sent</span>
                    <p style={{ fontSize: '10px', color: '#D1D5DB', fontStyle: 'italic', marginTop: '4px' }}>"RoadPulse AI: The pothole you reported on Sunset Boulevard has been repaired! Score: 91% PASS. Thank you for making our roads safer!"</p>
                  </div>

                  <button 
                    onClick={finalizeVerification}
                    className="crew-btn-large-orange"
                    style={{ padding: '12px', fontSize: '12px' }}
                  >
                    Done & Return to Command Center
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

    </div>
  );
}

export default App;

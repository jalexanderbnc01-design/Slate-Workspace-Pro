import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Layers,
  Activity,
  Flame,
  Users,
  Building2,
  FolderGit2,
  Radio,
  Calendar,
  Globe,
  Compass,
  Zap,
  TrendingUp,
  MapPin,
  ChevronRight,
  X,
  Filter,
  Eye,
  Sliders,
  Newspaper,
  ShieldCheck,
  Grid
} from 'lucide-react';
import { Signal, NetworkNode } from '../types';

const MAPLIBRE_DARK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'carto-dark-tiles': {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        'https://d.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
      ],
      tileSize: 256,
      attribution: '&copy; CartoDB &copy; OpenStreetMap'
    }
  },
  layers: [
    {
      id: 'carto-dark-base-layer',
      type: 'raster',
      source: 'carto-dark-tiles',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

export type NetworkMode = 'MAP' | 'GRAPH' | 'HYBRID';

export type HeatMode =
  | 'SIGNAL_ACTIVITY'
  | 'PEOPLE_ONLINE'
  | 'PROJECT_DENSITY'
  | 'TRENDING_TOPICS'
  | 'COMMUNITY_ACTIVITY'
  | 'PROJECT_ACTIVITY'
  | 'EVENTS'
  | 'CONNECTION_DENSITY';

export type TimeFilter = 'LIVE' | '1H' | '24H' | '7D' | '30D';

export interface GeographicRegion {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  activeUsers: number;
  signals24h: number;
  communitiesCount: number;
  projectsCount: number;
  eventsCount: number;
  heatScore: number; // 1-100
  topCommunities: { name: string; pct: number }[];
  trendingHashtags: string[];
  description: string;
  featuredSignals?: Signal[];
}

export interface InterCityArc {
  id: string;
  fromRegion: string;
  toRegion: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  sharedConnections: number;
  jointProjects: number;
  category: string;
}

export const GEOGRAPHIC_REGIONS: GeographicRegion[] = [
  {
    id: 'columbus',
    name: 'COLUMBUS, OH',
    country: 'United States',
    lat: 39.9612,
    lng: -82.9988,
    activeUsers: 318,
    signals24h: 742,
    communitiesCount: 28,
    projectsCount: 61,
    eventsCount: 7,
    heatScore: 92,
    topCommunities: [
      { name: 'CAD & BIM', pct: 36 },
      { name: 'Architecture', pct: 28 },
      { name: 'Local Cluster', pct: 20 },
      { name: 'AI & Robotics', pct: 16 }
    ],
    trendingHashtags: ['#Civil3D', '#ParametricWood', '#SmartColumbus', '#SlateOS'],
    description: 'Central Midwest tech hub focusing on heavy infrastructure BIM modeling, smart city logistics, and timber CAD studies.'
  },
  {
    id: 'nyc',
    name: 'NEW YORK CITY, NY',
    country: 'United States',
    lat: 40.7128,
    lng: -74.0060,
    activeUsers: 840,
    signals24h: 1890,
    communitiesCount: 45,
    projectsCount: 124,
    eventsCount: 14,
    heatScore: 98,
    topCommunities: [
      { name: 'Architecture', pct: 40 },
      { name: '3D & Worldbuilding', pct: 25 },
      { name: 'AI & Robotics', pct: 20 },
      { name: 'CAD & BIM', pct: 15 }
    ],
    trendingHashtags: ['#SkyscraperDesign', '#UnrealEngine5', '#StructuralAI', '#HighDensityBIM'],
    description: 'Global architecture headquarters with high density spatial computing and real-time skyscraper generative engineering.'
  },
  {
    id: 'sf',
    name: 'SAN FRANCISCO, CA',
    country: 'United States',
    lat: 37.7749,
    lng: -122.4194,
    activeUsers: 950,
    signals24h: 2100,
    communitiesCount: 52,
    projectsCount: 140,
    eventsCount: 18,
    heatScore: 99,
    topCommunities: [
      { name: 'AI & Robotics', pct: 45 },
      { name: 'Slate OS Kernel', pct: 25 },
      { name: '3D & Worldbuilding', pct: 20 },
      { name: 'CAD & BIM', pct: 10 }
    ],
    trendingHashtags: ['#SpatialAI', '#AutonomousBIM', '#WebGPU', '#SlateKernel'],
    description: 'Silicon Valley spatial AI research epicenter. Primary dev cluster for Slate OS WebAssembly kernel modules.'
  },
  {
    id: 'london',
    name: 'LONDON',
    country: 'United Kingdom',
    lat: 51.5074,
    lng: -0.1278,
    activeUsers: 620,
    signals24h: 1240,
    communitiesCount: 34,
    projectsCount: 88,
    eventsCount: 9,
    heatScore: 88,
    topCommunities: [
      { name: 'Architecture', pct: 38 },
      { name: 'CAD & BIM', pct: 32 },
      { name: '3D & Worldbuilding', pct: 18 },
      { name: 'AI & Robotics', pct: 12 }
    ],
    trendingHashtags: ['#UrbanMassTimber', '#GrasshopperCAD', '#BIM2026', '#UKParametric'],
    description: 'European hub for complex generative timber structures, parametric Grasshopper scripts, and historic building scan-to-BIM.'
  },
  {
    id: 'berlin',
    name: 'BERLIN',
    country: 'Germany',
    lat: 52.5200,
    lng: 13.4050,
    activeUsers: 410,
    signals24h: 890,
    communitiesCount: 24,
    projectsCount: 54,
    eventsCount: 6,
    heatScore: 82,
    topCommunities: [
      { name: '3D & Worldbuilding', pct: 35 },
      { name: 'Slate OS Kernel', pct: 30 },
      { name: 'AI & Robotics', pct: 20 },
      { name: 'Architecture', pct: 15 }
    ],
    trendingHashtags: ['#ModularHabitat', '#GenerativeMesh', '#WasmShader', '#OpenBIM'],
    description: 'Modular living prototype lab and open-source WebGPU shader research station.'
  },
  {
    id: 'tokyo',
    name: 'TOKYO',
    country: 'Japan',
    lat: 35.6762,
    lng: 139.6503,
    activeUsers: 780,
    signals24h: 1650,
    communitiesCount: 38,
    projectsCount: 96,
    eventsCount: 11,
    heatScore: 95,
    topCommunities: [
      { name: 'AI & Robotics', pct: 40 },
      { name: '3D & Worldbuilding', pct: 30 },
      { name: 'CAD & BIM', pct: 18 },
      { name: 'Slate OS Kernel', pct: 12 }
    ],
    trendingHashtags: ['#RoboticFabrication', '#SubMillimeterBIM', '#CyberMetropolis', '#SlateOS'],
    description: 'Robotic construction automation and sub-millimeter precision spatial LiDAR scanning.'
  },
  {
    id: 'sydney',
    name: 'SYDNEY',
    country: 'Australia',
    lat: -33.8688,
    lng: 151.2093,
    activeUsers: 290,
    signals24h: 580,
    communitiesCount: 19,
    projectsCount: 38,
    eventsCount: 4,
    heatScore: 75,
    topCommunities: [
      { name: 'Architecture', pct: 42 },
      { name: 'CAD & BIM', pct: 30 },
      { name: 'Local Cluster', pct: 18 },
      { name: 'AI & Robotics', pct: 10 }
    ],
    trendingHashtags: ['#SolarFacade', '#SpatialTwin', '#ParametricGrid', '#PacificBIM'],
    description: 'Pacific network cluster specializing in climate-resilient solar kinetic facade architecture.'
  }
];

export const INTER_CITY_ARCS: InterCityArc[] = [
  { id: 'arc_col_nyc', fromRegion: 'Columbus', toRegion: 'NYC', fromCoords: [39.9612, -82.9988], toCoords: [40.7128, -74.0060], sharedConnections: 214, jointProjects: 18, category: 'CAD & Architecture' },
  { id: 'arc_col_sf', fromRegion: 'Columbus', toRegion: 'San Francisco', fromCoords: [39.9612, -82.9988], toCoords: [37.7749, -122.4194], sharedConnections: 142, jointProjects: 12, category: 'AI & Slate OS' },
  { id: 'arc_nyc_lon', fromRegion: 'NYC', toRegion: 'London', fromCoords: [40.7128, -74.0060], toCoords: [51.5074, -0.1278], sharedConnections: 420, jointProjects: 35, category: 'Global BIM Sync' },
  { id: 'arc_sf_tokyo', fromRegion: 'San Francisco', toRegion: 'Tokyo', fromCoords: [37.7749, -122.4194], toCoords: [35.6762, 139.6503], sharedConnections: 310, jointProjects: 28, category: 'Spatial AI Robotics' },
  { id: 'arc_lon_berlin', fromRegion: 'London', toRegion: 'Berlin', fromCoords: [51.5074, -0.1278], toCoords: [52.5200, 13.4050], sharedConnections: 185, jointProjects: 15, category: 'Mass Timber Research' },
  { id: 'arc_tokyo_sydney', fromRegion: 'Tokyo', toRegion: 'Sydney', fromCoords: [35.6762, 139.6503], toCoords: [-33.8688, 151.2093], sharedConnections: 120, jointProjects: 8, category: 'Pacific Digital Twin' }
];

interface NetworkMapProps {
  signals?: Signal[];
  nodes?: NetworkNode[];
  onSelectRegion?: (region: GeographicRegion) => void;
  onFilterTopic?: (topic: string) => void;
  selectedCommunityFilter?: string | null;
  activeTab?: string;
  activeNetwork?: string;
  activeHeatMode?: HeatMode;
  onHeatModeChange?: (mode: HeatMode) => void;
  className?: string;
}

export const NetworkMap: React.FC<NetworkMapProps> = ({
  signals = [],
  nodes = [],
  onSelectRegion,
  onFilterTopic,
  selectedCommunityFilter,
  activeTab,
  activeNetwork,
  activeHeatMode: propActiveHeatMode,
  onHeatModeChange,
  className = ''
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [activeMode, setActiveMode] = useState<NetworkMode>('MAP');
  const [localHeatMode, setLocalHeatMode] = useState<HeatMode>('SIGNAL_ACTIVITY');

  const activeHeatMode = propActiveHeatMode || localHeatMode;

  const handleHeatModeSelect = (mode: HeatMode) => {
    setLocalHeatMode(mode);
    if (onHeatModeChange) {
      onHeatModeChange(mode);
    }
    if (!layerToggles.heat) {
      setLayerToggles((prev) => ({ ...prev, heat: true }));
    }
  };
  const [activeTimeFilter, setActiveTimeFilter] = useState<TimeFilter>('24H');
  const [selectedRegion, setSelectedRegion] = useState<GeographicRegion | null>(GEOGRAPHIC_REGIONS[0]);
  const [weatherData, setWeatherData] = useState<{ temp: number; text: string; icon: string } | null>({ temp: 72, text: 'CLOUDY', icon: '☁' });
  const [showTrendingPanel, setShowTrendingPanel] = useState<boolean>(true);

  // Fetch Open-Meteo Weather for selected region
  useEffect(() => {
    if (!selectedRegion) return;
    const fetchWeather = async () => {
      try {
        const res = await fetch(`/api/weather?lat=${selectedRegion.lat}&lng=${selectedRegion.lng}`);
        const data = await res.json();
        if (data.current_weather) {
          const tempC = data.current_weather.temperature;
          const tempF = Math.round((tempC * 9/5) + 32);
          const code = data.current_weather.weathercode;
          let text = 'CLEAR';
          let icon = '☀';
          if (code >= 1 && code <= 3) { text = 'CLOUDY'; icon = '☁'; }
          else if (code >= 45 && code <= 48) { text = 'FOGGY'; icon = '🌫'; }
          else if (code >= 51 && code <= 80) { text = 'RAIN / STORM'; icon = '⛈'; }
          else if (code >= 71) { text = 'SNOW'; icon = '❄'; }

          setWeatherData({ temp: tempF, text, icon });
        }
      } catch (err) {
        console.error('Weather fetch error:', err);
      }
    };
    fetchWeather();
  }, [selectedRegion]);

  // Layers Toggles
  const [layerToggles, setLayerToggles] = useState({
    heat: true,
    communities: true,
    projects: true,
    people: false,
    signals: true,
    events: false,
    connections: true,
    news: true,
    grid3d: true
  });

  const [isLayersPanelOpen, setIsLayersPanelOpen] = useState<boolean>(false);

  // Initialize MapLibre GL Map
  useEffect(() => {
    const container = mapContainerRef.current;
    const containerExists = !!container;
    const containerWidth = container?.clientWidth || 0;
    const containerHeight = container?.clientHeight || 0;
    const isNonZeroHeight = containerHeight > 0;
    const isStyleValid = !!MAPLIBRE_DARK_STYLE && Array.isArray(MAPLIBRE_DARK_STYLE.layers) && MAPLIBRE_DARK_STYLE.version === 8;

    console.log('[MapLibre Initialization Verification]', {
      containerExists,
      containerWidth,
      containerHeight,
      isNonZeroHeight,
      isStyleValid,
      activeTab,
      activeNetwork,
      isNetworkTabActive: activeTab === 'NETWORK' || !activeTab,
      mapInstanceExists: !!mapInstanceRef.current
    });

    if (!container) {
      console.warn('[MapLibre Lifecycle] mapContainerRef is null, deferring initialization until container mounts.');
      return;
    }

    if (!mapInstanceRef.current) {
      console.log('[MapLibre Lifecycle] Initializing new MapLibre instance for activeTab:', activeTab || 'DEFAULT');

      const MapConstructor = maplibregl.Map || (maplibregl as any).default?.Map;

      const map = new MapConstructor({
        container: container,
        style: MAPLIBRE_DARK_STYLE,
        center: [-15.0, 30.0],
        zoom: 2,
        pitch: 20,
        bearing: 0,
        attributionControl: false
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');

      map.on('error', (e) => {
        console.warn('[MapLibre Lifecycle] Map error:', e);
      });

      const setupLayers = () => {
        console.log('[MapLibre Lifecycle] Setup layers triggered (load / style.load)');
        if (!map.getSource('slate-heatmap-source')) {
          map.addSource('slate-heatmap-source', {
            type: 'geojson',
            data: getHeatmapGeoJSON(GEOGRAPHIC_REGIONS, activeHeatMode, signals, nodes)
          });

          map.addLayer({
            id: 'slate-heatmap-layer',
            type: 'heatmap',
            source: 'slate-heatmap-source',
            paint: {
              'heatmap-weight': ['get', 'weight'],
              'heatmap-intensity': 1.8,
              'heatmap-color': [
                'interpolate',
                ['linear'],
                ['heatmap-density'],
                0,
                'rgba(5, 12, 20, 0)',
                0.15,
                'rgba(0, 100, 160, 0.35)',
                0.4,
                'rgba(0, 180, 220, 0.65)',
                0.7,
                'rgba(0, 240, 255, 0.85)',
                0.88,
                'rgba(120, 250, 255, 0.95)',
                1.0,
                'rgba(255, 255, 255, 1.0)'
              ],
              'heatmap-radius': 50,
              'heatmap-opacity': 0.82
            }
          });
        }

        if (!map.getSource('slate-arcs-source')) {
          map.addSource('slate-arcs-source', {
            type: 'geojson',
            data: getArcGeoJSON(INTER_CITY_ARCS)
          });

          map.addLayer({
            id: 'slate-arcs-layer',
            type: 'line',
            source: 'slate-arcs-source',
            paint: {
              'line-color': '#00F0FF',
              'line-width': 2,
              'line-opacity': 0.6,
              'line-dasharray': [2, 2]
            }
          });
        }

        updateMarkersAndOverlays();
      };

      map.on('load', () => {
        console.log('[MapLibre Lifecycle] Map "load" event completed.');
        setupLayers();
      });

      map.on('style.load', () => {
        console.log('[MapLibre Lifecycle] Map "style.load" event completed.');
        setupLayers();
      });

      // Force MapLibre to resize when mounted or container changes
      const timer1 = setTimeout(() => {
        map.resize();
        console.log('[MapLibre Lifecycle] Timer resize executed (100ms)');
      }, 100);
      const timer2 = setTimeout(() => {
        map.resize();
        console.log('[MapLibre Lifecycle] Timer resize executed (500ms)');
      }, 500);

      const resizeObserver = new ResizeObserver(() => {
        map.resize();
        console.log('[MapLibre Lifecycle] ResizeObserver triggered map.resize()');
      });
      resizeObserver.observe(container);

      mapInstanceRef.current = map;

      return () => {
        console.log('[MapLibre Lifecycle] Cleaning up MapLibre instance');
        clearTimeout(timer1);
        clearTimeout(timer2);
        resizeObserver.disconnect();
        map.remove();
        mapInstanceRef.current = null;
      };
    } else {
      console.log('[MapLibre Lifecycle] Map instance already initialized, resizing for activeTab:', activeTab);
      const timer = setTimeout(() => {
        mapInstanceRef.current?.resize();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTab, activeNetwork]);

  // Handle re-render & map resize on activeTab / activeNetwork / activeMode state changes
  useEffect(() => {
    console.log('[MapLibre Navigation Monitor] activeTab/activeNetwork state changed:', {
      activeTab,
      activeNetwork,
      activeMode,
      mapInitialized: !!mapInstanceRef.current
    });

    if (mapInstanceRef.current) {
      // Staggered map resizes to accommodate container layout transitions when navigating into/out of NETWORK tab
      const t1 = setTimeout(() => {
        mapInstanceRef.current?.resize();
        console.log('[MapLibre Navigation Monitor] Staggered resize 1 (50ms)');
      }, 50);

      const t2 = setTimeout(() => {
        mapInstanceRef.current?.resize();
        console.log('[MapLibre Navigation Monitor] Staggered resize 2 (200ms)');
      }, 200);

      const t3 = setTimeout(() => {
        mapInstanceRef.current?.resize();
        console.log('[MapLibre Navigation Monitor] Staggered resize 3 (500ms)');
      }, 500);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [activeTab, activeNetwork, activeMode]);

  // Update Map Data when filters change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (map.isStyleLoaded()) {
      // Update Heatmap Source
      const heatSource = map.getSource('slate-heatmap-source') as maplibregl.GeoJSONSource;
      if (heatSource) {
        heatSource.setData(getHeatmapGeoJSON(GEOGRAPHIC_REGIONS, activeHeatMode, signals, nodes));
      }

      // Toggle Heat Layer visibility
      if (map.getLayer('slate-heatmap-layer')) {
        map.setLayoutProperty(
          'slate-heatmap-layer',
          'visibility',
          layerToggles.heat ? 'visible' : 'none'
        );
      }

      // Toggle Connections Arc Layer visibility
      if (map.getLayer('slate-arcs-layer')) {
        map.setLayoutProperty(
          'slate-arcs-layer',
          'visibility',
          layerToggles.connections ? 'visible' : 'none'
        );
      }

      updateMarkersAndOverlays();
    }
  }, [activeMode, activeHeatMode, activeTimeFilter, layerToggles, selectedCommunityFilter, signals, nodes]);

  // Construct Heatmap GeoJSON based on active heat metric & signal/node data aggregation
  function getHeatmapGeoJSON(
    regions: GeographicRegion[],
    heatMode: HeatMode,
    signalsList: Signal[] = [],
    nodesList: NetworkNode[] = []
  ): GeoJSON.FeatureCollection {
    const features: GeoJSON.Feature[] = [];

    // 1. Process Geographic Regions
    regions.forEach((r) => {
      let weight = r.heatScore / 100;
      if (heatMode === 'SIGNAL_ACTIVITY') {
        const regionSignals = signalsList.filter((s) => {
          const loc = s.metadata?.location || '';
          const topic = s.metadata?.topic || '';
          return (
            loc.toLowerCase().includes(r.name.toLowerCase().split(',')[0]) ||
            topic.toLowerCase().includes(r.name.toLowerCase().split(',')[0]) ||
            s.content.toLowerCase().includes(r.name.toLowerCase().split(',')[0])
          );
        });
        weight = Math.min(1, (r.signals24h + regionSignals.length * 120) / 2000);
      } else if (heatMode === 'PEOPLE_ONLINE') {
        const regionNodes = nodesList.filter((n) => {
          const personLoc = n.personMeta?.location || '';
          return (
            personLoc.toLowerCase().includes(r.name.toLowerCase().split(',')[0]) ||
            n.label.toLowerCase().includes(r.name.toLowerCase().split(',')[0]) ||
            n.parentId === r.id
          );
        });
        const onlineCount = regionNodes.filter((n) => n.personMeta?.online).length;
        weight = Math.min(1, (r.activeUsers + onlineCount * 75) / 1000);
      } else if (heatMode === 'PROJECT_DENSITY' || heatMode === 'PROJECT_ACTIVITY') {
        const projSignals = signalsList.filter(
          (s) => s.metadata?.type === 'PROJECT' || s.content.toLowerCase().includes('project')
        ).length;
        weight = Math.min(1, (r.projectsCount * 6 + projSignals * 8) / 150);
      } else if (heatMode === 'TRENDING_TOPICS') {
        const topicCount = r.trendingHashtags.length * 15 + signalsList.filter((s) => s.tags?.length).length * 8;
        weight = Math.min(1, topicCount / 100);
      } else if (heatMode === 'COMMUNITY_ACTIVITY') {
        weight = Math.min(1, r.communitiesCount / 50);
      } else if (heatMode === 'EVENTS') {
        weight = Math.min(1, r.eventsCount / 20);
      } else if (heatMode === 'CONNECTION_DENSITY') {
        weight = Math.min(1, r.heatScore / 100);
      }

      features.push({
        type: 'Feature',
        properties: { weight, name: r.name, type: 'region' },
        geometry: {
          type: 'Point',
          coordinates: [r.lng, r.lat]
        }
      });
    });

    // 2. Add Signal-derived data points for granular spatial heat distribution
    signalsList.forEach((s, idx) => {
      const targetRegion = regions[idx % regions.length];
      const jitterLng = targetRegion.lng + Math.sin(idx * 2.7) * 1.6;
      const jitterLat = targetRegion.lat + Math.cos(idx * 2.7) * 1.6;

      let sigWeight = 0.45;
      if (heatMode === 'SIGNAL_ACTIVITY') {
        sigWeight = Math.min(1, 0.4 + (s.likes + s.reSignals) / 100);
      } else if (heatMode === 'TRENDING_TOPICS') {
        sigWeight = s.tags && s.tags.length > 0 ? Math.min(1, 0.5 + s.tags.length * 0.15) : 0.3;
      } else if (heatMode === 'PROJECT_DENSITY' || heatMode === 'PROJECT_ACTIVITY') {
        sigWeight = s.metadata?.type === 'PROJECT' ? 0.9 : 0.4;
      }

      features.push({
        type: 'Feature',
        properties: { weight: sigWeight, name: s.metadata?.author || s.title, id: s.id },
        geometry: {
          type: 'Point',
          coordinates: [jitterLng, jitterLat]
        }
      });
    });

    // 3. Add Node-derived data points
    nodesList.forEach((n, idx) => {
      const targetRegion = regions[idx % regions.length];
      const jitterLng = targetRegion.lng + Math.cos(idx * 1.9) * 2.1;
      const jitterLat = targetRegion.lat + Math.sin(idx * 1.9) * 2.1;

      let nodeWeight = 0.35;
      if (heatMode === 'PEOPLE_ONLINE') {
        nodeWeight = n.personMeta?.online ? 0.95 : 0.3;
      } else if (heatMode === 'PROJECT_DENSITY' || heatMode === 'PROJECT_ACTIVITY') {
        nodeWeight = Math.min(1, (n.signalCount || 6) / 22);
      }

      features.push({
        type: 'Feature',
        properties: { weight: nodeWeight, name: n.label, id: n.id },
        geometry: {
          type: 'Point',
          coordinates: [jitterLng, jitterLat]
        }
      });
    });

    return {
      type: 'FeatureCollection',
      features
    };
  }

  // Construct Arc GeoJSON
  function getArcGeoJSON(arcs: InterCityArc[]): GeoJSON.FeatureCollection {
    return {
      type: 'FeatureCollection',
      features: arcs.map((arc) => ({
        type: 'Feature',
        properties: { name: `${arc.fromRegion} - ${arc.toRegion}` },
        geometry: {
          type: 'LineString',
          coordinates: [
            [arc.fromCoords[1], arc.fromCoords[0]],
            [
              (arc.fromCoords[1] + arc.toCoords[1]) / 2,
              (arc.fromCoords[0] + arc.toCoords[0]) / 2 + 6
            ],
            [arc.toCoords[1], arc.toCoords[0]]
          ]
        }
      }))
    };
  }

  // Update HTML Markers on MapLibre
  const updateMarkersAndOverlays = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    GEOGRAPHIC_REGIONS.forEach((region) => {
      // Community filter check
      if (selectedCommunityFilter && selectedCommunityFilter !== 'ALL') {
        const matches = region.topCommunities.some((tc) =>
          tc.name.toUpperCase().includes(selectedCommunityFilter.toUpperCase())
        );
        if (!matches) return;
      }

      // Create Custom HTML Element for City Node Marker
      const el = document.createElement('div');
      el.className = 'custom-maplibre-slate-node';
      el.style.cssText = `
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: #0A0A0B;
        border: 2px solid #00F0FF;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 16px rgba(0, 240, 255, 0.7);
        cursor: pointer;
        transition: transform 0.2s;
      `;

      const inner = document.createElement('div');
      inner.style.cssText = `
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #00F0FF;
      `;
      el.appendChild(inner);

      // Popup Tooltip
      const popup = new maplibregl.Popup({ offset: 25, closeButton: false }).setHTML(`
        <div style="font-family: monospace; background: #0F0F12; color: #FFFFFF; padding: 6px 10px; border: 1px solid #00F0FF; font-size: 11px; border-radius: 6px; box-shadow: 0 0 15px rgba(0,240,255,0.25);">
          <div style="color: #00F0FF; font-weight: bold;">MAPLIBRE // ${region.name}</div>
          <div style="color: #6A6A72; font-size: 9px; margin-top: 2px;">ACTIVE USERS: ${region.activeUsers} | SIGNALS: ${region.signals24h}</div>
          <div style="color: #00F0FF; font-size: 9px; margin-top: 2px;">CLICK TO INSPECT REGION</div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([region.lng, region.lat])
        .setPopup(popup)
        .addTo(map);

      el.addEventListener('click', () => {
        setSelectedRegion(region);
        if (onSelectRegion) onSelectRegion(region);
        map.flyTo({ center: [region.lng, region.lat], zoom: 6, duration: 1200 });
      });

      markersRef.current.push(marker);

      // HYBRID mode sub-node markers
      if (activeMode === 'HYBRID' && layerToggles.communities) {
        region.topCommunities.forEach((comm, idx) => {
          const offsetLat = region.lat + (idx % 2 === 0 ? 0.25 : -0.25);
          const offsetLng = region.lng + (idx > 1 ? 0.35 : -0.35);

          const subEl = document.createElement('div');
          subEl.style.cssText = `
            padding: 2px 6px;
            background: #0F0F12;
            border: 1px solid #00F0FF;
            color: #00F0FF;
            font-family: monospace;
            font-size: 9px;
            font-weight: bold;
            border-radius: 4px;
            white-space: nowrap;
            box-shadow: 0 0 8px rgba(0,240,255,0.4);
            cursor: pointer;
          `;
          subEl.innerText = `◈ ${comm.name} (${comm.pct}%)`;

          const subMarker = new maplibregl.Marker({ element: subEl })
            .setLngLat([offsetLng, offsetLat])
            .addTo(map);

          markersRef.current.push(subMarker);
        });
      }
    });
  };

  const handleFlyToRegion = (region: GeographicRegion) => {
    setSelectedRegion(region);
    if (onSelectRegion) onSelectRegion(region);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo({ center: [region.lng, region.lat], zoom: 6, duration: 1200 });
    }
  };

  return (
    <div className={`relative bg-[#050506] border border-[#2A2A2E] flex flex-col font-mono rounded-[10px] overflow-hidden ${className}`}>
      
      {/* 1. TOP NETWORK MAP CONTROLS BAR */}
      <div className="h-11 border-b border-[#2A2A2E] bg-[#0F0F12] px-3 sm:px-4 flex items-center justify-between z-10 flex-wrap gap-2">
        
        {/* Left Title & Status */}
        <div className="flex items-center space-x-3">
          <div className="text-[11px] font-bold text-[#00F0FF] flex items-center gap-1.5 uppercase tracking-wider">
            <Globe className="w-4 h-4 text-[#00F0FF] animate-pulse" />
            <span>MAPLIBRE GL MAP // REALTIME SUBSPACE</span>
          </div>
          <span className="hidden md:inline-block text-[10px] text-[#6A6A72]">
            NODES: {GEOGRAPHIC_REGIONS.length} REGIONS | ARCS: {INTER_CITY_ARCS.length}
          </span>
        </div>

        {/* Center Mode Switcher: MAP | GRAPH | HYBRID */}
        <div className="flex items-center space-x-1 bg-[#0A0A0B] p-0.5 border border-[#2A2A2E] rounded-[6px]">
          {(['MAP', 'HYBRID', 'GRAPH'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setActiveMode(m)}
              className={`px-2.5 py-1 text-[10px] font-bold transition rounded-[4px] ${
                activeMode === m
                  ? 'bg-[#00F0FF] text-[#0A0A0B]'
                  : 'text-[#6A6A72] hover:text-white hover:bg-[#1A1A1E]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center space-x-2">
          
          {/* Time Filter Pill */}
          <div className="flex items-center space-x-1 bg-[#0A0A0B] p-0.5 border border-[#2A2A2E] rounded-[6px]">
            {(['LIVE', '1H', '24H', '7D', '30D'] as TimeFilter[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setActiveTimeFilter(tf)}
                className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                  activeTimeFilter === tf
                    ? 'bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E]'
                    : 'text-[#6A6A72] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Layers Toggle Button */}
          <button
            onClick={() => setIsLayersPanelOpen(!isLayersPanelOpen)}
            className={`px-2.5 py-1 border text-[10px] font-bold flex items-center gap-1.5 rounded-[6px] transition ${
              isLayersPanelOpen
                ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF]'
                : 'bg-[#1A1A1E] text-[#00F0FF] border-[#2A2A2E] hover:border-[#00F0FF]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">GIS LAYERS</span>
          </button>
        </div>
      </div>

      {/* 2. HEAT MODE METRIC SELECTOR STRIP */}
      <div className="bg-[#0A0A0B] border-b border-[#2A2A2E] px-3 py-1.5 flex items-center space-x-2 overflow-x-auto scrollbar-none z-10 text-[10px]">
        
        {/* State-Based Heatmap Overlay Toggle Button */}
        <button
          onClick={() => setLayerToggles((prev) => ({ ...prev, heat: !prev.heat }))}
          className={`px-2.5 py-1 font-bold rounded-[4px] shrink-0 flex items-center gap-1.5 transition border ${
            layerToggles.heat
              ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
              : 'bg-[#1A1A1E] text-[#6A6A72] border-[#2A2A2E] hover:text-white'
          }`}
        >
          <Flame className={`w-3.5 h-3.5 ${layerToggles.heat ? 'animate-pulse' : ''}`} />
          <span>HEATMAP: {layerToggles.heat ? 'ENABLED' : 'DISABLED'}</span>
        </button>

        <span className="text-[#2A2A2E] font-bold shrink-0">|</span>

        <span className="text-[#6A6A72] font-bold uppercase shrink-0 flex items-center gap-1">
          METRIC MODE:
        </span>

        {[
          { id: 'SIGNAL_ACTIVITY', label: '◉ SIGNAL ACTIVITY' },
          { id: 'PEOPLE_ONLINE', label: '○ PEOPLE ONLINE' },
          { id: 'PROJECT_DENSITY', label: '○ PROJECT DENSITY' },
          { id: 'TRENDING_TOPICS', label: '○ TRENDING TOPICS' },
          { id: 'COMMUNITY_ACTIVITY', label: '○ COMMUNITIES' },
          { id: 'EVENTS', label: '○ EVENTS' }
        ].map((hm) => (
          <button
            key={hm.id}
            onClick={() => handleHeatModeSelect(hm.id as HeatMode)}
            className={`px-2.5 py-1 font-bold rounded-[4px] whitespace-nowrap transition border ${
              activeHeatMode === hm.id && layerToggles.heat
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF] shadow-[0_0_8px_rgba(0,240,255,0.3)]'
                : 'bg-[#0F0F12] text-[#6A6A72] border-[#2A2A2E] hover:text-white'
            }`}
          >
            {hm.label}
          </button>
        ))}
      </div>

      {/* 3. MAP CANVAS CONTAINER */}
      <div className="relative w-full h-[450px] sm:h-[500px] min-h-[420px] bg-[#050506]">
        
        {/* MAPLIBRE MAP ELEMENT */}
        <div ref={mapContainerRef} className="w-full h-full min-h-[420px] relative z-0" />

        {/* GIS LAYERS PANEL DRAWER OVERLAY */}
        {isLayersPanelOpen && (
          <div className="absolute top-3 right-3 bg-[#0F0F12]/95 backdrop-blur border-2 border-[#00F0FF] p-3.5 rounded-[8px] z-20 w-60 shadow-[0_0_20px_rgba(0,240,255,0.2)] text-xs space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2 font-bold text-[#00F0FF]">
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>GIS MAP LAYERS</span>
              </div>
              <button
                onClick={() => setIsLayersPanelOpen(false)}
                className="text-[#6A6A72] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 pt-1">
              {[
                { key: 'heat', label: 'MapLibre Heatmap Layer' },
                { key: 'communities', label: 'Community Clusters' },
                { key: 'projects', label: 'Active Projects' },
                { key: 'people', label: 'User Clusters' },
                { key: 'signals', label: 'Live Signal Drops' },
                { key: 'events', label: 'Regional Events' },
                { key: 'connections', label: 'Inter-City Arcs' },
                { key: 'news', label: 'External News Feed' },
                { key: 'grid3d', label: 'Technical Spatial Grid' }
              ].map((item) => {
                const isChecked = (layerToggles as any)[item.key];
                return (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-1.5 bg-[#0A0A0B] border border-[#2A2A2E] hover:border-[#00F0FF] rounded cursor-pointer transition"
                  >
                    <span className="text-[11px] text-[#D1D1D1]">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) =>
                        setLayerToggles((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="accent-[#00F0FF]"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* QUICK REGION QUICK-FLY BAR */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-16rem)] overflow-x-auto scrollbar-none">
          {GEOGRAPHIC_REGIONS.map((r) => {
            const isSelected = selectedRegion?.id === r.id;
            return (
              <button
                key={r.id}
                onClick={() => handleFlyToRegion(r)}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-[4px] border transition flex items-center gap-1 whitespace-nowrap shadow-md ${
                  isSelected
                    ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF]'
                    : 'bg-[#0F0F12]/90 backdrop-blur text-[#D1D1D1] border-[#2A2A2E] hover:border-[#00F0FF]'
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>{r.name.split(',')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* SELECTED REGION INSPECTION DRAWER */}
        {selectedRegion && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md bg-[#0F0F12]/95 backdrop-blur border-2 border-[#00F0FF] p-4 rounded-[10px] z-20 shadow-[0_0_25px_rgba(0,240,255,0.25)] space-y-3 font-mono animate-fadeIn">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#2A2A2E] pb-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-[#00F0FF]/20 text-[#00F0FF] text-[9px] font-bold uppercase rounded border border-[#00F0FF]">
                    ACTIVE REGION
                  </span>
                  <span className="text-[10px] text-[#6A6A72]">{selectedRegion.country}</span>
                </div>
                <h2 className="text-base font-bold text-white tracking-tight mt-0.5">
                  {selectedRegion.name}
                </h2>
              </div>
              <button
                onClick={() => setSelectedRegion(null)}
                className="text-[#6A6A72] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Open-Meteo Live Weather Overlay */}
            {weatherData && (
              <div className="bg-[#0A0A0B] border border-[#00F0FF] p-2 rounded-[6px] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{weatherData.icon}</span>
                  <div>
                    <span className="font-bold text-[#00F0FF] uppercase block text-[10px]">
                      {selectedRegion.name.split(',')[0]} NETWORK WEATHER
                    </span>
                    <span className="text-white font-bold">{weatherData.temp}°F {weatherData.text}</span>
                  </div>
                </div>
                <div className="text-right text-[9px] text-[#6A6A72]">
                  <span>OPEN-METEO LIVE</span>
                  <span className="block text-[#00F0FF] font-bold">{selectedRegion.activeUsers} ACTIVE USERS</span>
                </div>
              </div>
            )}

            <p className="text-xs text-[#D1D1D1] leading-relaxed">
              {selectedRegion.description}
            </p>

            {/* Metrics Grid */}
            <div className="grid grid-cols-4 gap-1.5 text-center bg-[#0A0A0B] p-2 border border-[#2A2A2E] rounded-[6px]">
              <div>
                <span className="block text-sm font-bold text-[#00F0FF]">{selectedRegion.activeUsers}</span>
                <span className="text-[9px] text-[#6A6A72]">USERS</span>
              </div>
              <div>
                <span className="block text-sm font-bold text-white">{selectedRegion.signals24h}</span>
                <span className="text-[9px] text-[#6A6A72]">SIGNALS/24H</span>
              </div>
              <div>
                <span className="block text-sm font-bold text-white">{selectedRegion.communitiesCount}</span>
                <span className="text-[9px] text-[#6A6A72]">NETWORKS</span>
              </div>
              <div>
                <span className="block text-sm font-bold text-[#00F0FF]">{selectedRegion.projectsCount}</span>
                <span className="text-[9px] text-[#6A6A72]">PROJECTS</span>
              </div>
            </div>

            {/* Top Communities Breakdown */}
            <div className="space-y-1">
              <span className="text-[10px] text-[#6A6A72] font-bold uppercase">TOP COMMUNITY CLUSTERS:</span>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                {selectedRegion.topCommunities.map((tc, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-[#1A1A1E] px-2 py-1 rounded border border-[#2A2A2E]">
                    <span className="text-white font-bold">{tc.name}</span>
                    <span className="text-[#00F0FF]">{tc.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Hashtags */}
            <div className="flex flex-wrap items-center gap-1 pt-1">
              {selectedRegion.trendingHashtags.map((tag, idx) => (
                <span key={idx} className="px-2 py-0.5 bg-[#0A0A0B] text-[#00F0FF] border border-[#2A2A2E] text-[9px] rounded font-bold">
                  {tag}
                </span>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 pt-1">
              <button
                onClick={() => {
                  if (onFilterTopic) onFilterTopic(selectedRegion.name.split(',')[0]);
                }}
                className="flex-1 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs hover:bg-cyan-300 transition rounded-[6px] text-center"
              >
                ENTER REGION
              </button>
              <button
                onClick={() => {
                  if (onFilterTopic) onFilterTopic(selectedRegion.topCommunities[0]?.name || 'Architecture');
                }}
                className="flex-1 py-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-white hover:border-[#00F0FF] font-bold text-xs transition rounded-[6px] text-center"
              >
                VIEW SIGNALS
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. BOTTOM LEGEND BAR */}
      <div className="bg-[#0F0F12] border-t border-[#2A2A2E] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#6A6A72]">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF] inline-block shadow-[0_0_8px_#00F0FF]" />
            <span className="text-white font-bold">MAPLIBRE HEAT (CYAN CORE)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]/40 inline-block" />
            <span className="text-[#D1D1D1]">MEDIUM REGIONAL CLUSTER</span>
          </span>
        </div>

        <div className="text-[9px] text-[#6A6A72]">
          CLICK ANY REGION NODE TO OPEN REGIONAL TELEMETRY
        </div>
      </div>
    </div>
  );
};

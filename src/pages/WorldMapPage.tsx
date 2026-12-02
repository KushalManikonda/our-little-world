import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Map as MapIcon,
  MapPin,
  CheckCircle2,
  ExternalLink,
  X,
  Compass,
  KeyRound,
  Sparkles,
  Plus,
  Search,
  Camera,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { CATEGORY_DISPLAY_NAMES, WishlistItem } from '@/types';
import { getGoogleMapsApiKey, loadGoogleMapsScript } from '@/services/maps/placesService';
import { AddPlaceModal } from '@/components/map/AddPlaceModal';

interface WorldMapPageProps {
  onOpenDetails: (item: WishlistItem) => void;
}

interface MapPinEntry {
  id: string;
  title: string;
  subtitle?: string;
  address?: string;
  lat: number;
  lng: number;
  visited: boolean;
  item: WishlistItem;
  coverImageUrl?: string;
}

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => unknown;
        Marker: new (opts: Record<string, unknown>) => {
          addListener: (event: string, cb: () => void) => void;
          setMap: (map: unknown | null) => void;
        };
        SymbolPath: { CIRCLE: unknown };
      };
    };
  }
}

export const WorldMapPage: React.FC<WorldMapPageProps> = ({ onOpenDetails }) => {
  const { items, updateItem, memoryRecords } = useApp();
  const navigate = useNavigate();
  const mapsApiKey = getGoogleMapsApiKey();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'planned' | 'visited'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPin, setSelectedPin] = useState<MapPinEntry | null>(null);
  const [highlightedPinId, setHighlightedPinId] = useState<string | null>(null);
  const [isAddPlaceOpen, setIsAddPlaceOpen] = useState(false);

  // Extract all pins from wishlist items + nested travel cities & attractions
  const allPins = useMemo<MapPinEntry[]>(() => {
    const pins: MapPinEntry[] = [];
    for (const item of items) {
      if (item.isArchived) continue;
      const itemVisited = item.status === 'completed';

      if (typeof item.lat === 'number' && typeof item.lng === 'number') {
        pins.push({
          id: `item-${item.id}`,
          title: item.title,
          subtitle: CATEGORY_DISPLAY_NAMES[item.category],
          address: item.formattedAddress || item.locationName || item.address,
          lat: item.lat,
          lng: item.lng,
          visited: itemVisited,
          item,
          coverImageUrl: item.coverImageUrl,
        });
      }

      if (item.travelDetails) {
        if (
          typeof item.travelDetails.lat === 'number' &&
          typeof item.travelDetails.lng === 'number' &&
          !(typeof item.lat === 'number' && typeof item.lng === 'number')
        ) {
          pins.push({
            id: `country-${item.id}`,
            title: item.travelDetails.countryName || item.title,
            subtitle: `${item.travelDetails.estimatedDays} days • ${item.travelDetails.preferredSeason || 'Dream Trip'}`,
            lat: item.travelDetails.lat,
            lng: item.travelDetails.lng,
            visited: itemVisited,
            item,
            coverImageUrl: item.coverImageUrl,
          });
        }

        for (const city of item.travelDetails.cities) {
          if (typeof city.lat === 'number' && typeof city.lng === 'number') {
            pins.push({
              id: `city-${city.id}`,
              title: `${city.name}, ${item.travelDetails.countryName || item.title}`,
              subtitle: `${city.estimatedDays} days planned`,
              lat: city.lat,
              lng: city.lng,
              visited: itemVisited,
              item,
              coverImageUrl: city.coverImageUrl || item.coverImageUrl,
            });
          }
        }
      }
    }
    return pins;
  }, [items]);

  const filteredPins = useMemo(() => {
    return allPins
      .filter((p) => {
        if (filter === 'planned') return !p.visited;
        if (filter === 'visited') return p.visited;
        return true;
      })
      .filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          (p.address?.toLowerCase().includes(q) ?? false) ||
          (p.subtitle?.toLowerCase().includes(q) ?? false)
        );
      });
  }, [allPins, filter, searchQuery]);

  // Dynamically load Google Maps JS API if key is configured
  useEffect(() => {
    if (!mapsApiKey) return;
    loadGoogleMapsScript()
      .then(() => setMapsLoaded(true))
      .catch((err) => setMapsError(err instanceof Error ? err.message : 'Failed to load Google Maps.'));
  }, [mapsApiKey]);

  // Render map + markers once script is ready
  useEffect(() => {
    if (!mapsLoaded || !mapContainerRef.current || !window.google?.maps) return;

    const gmaps = window.google.maps;
    const center = filteredPins[0]
      ? { lat: filteredPins[0].lat, lng: filteredPins[0].lng }
      : { lat: 20, lng: 15 };

    const map = new gmaps.Map(mapContainerRef.current, {
      center,
      zoom: filteredPins.length > 0 ? 3 : 2,
      mapTypeControl: false,
      streetViewControl: false,
      styles: [
        { featureType: 'water', stylers: [{ color: '#cde8f7' }] },
        { featureType: 'landscape', stylers: [{ color: '#fff9f0' }] },
      ],
    });

    const markers = filteredPins.map((pin) => {
      const isHighlighted = highlightedPinId === pin.id;
      const marker = new gmaps.Marker({
        position: { lat: pin.lat, lng: pin.lng },
        map,
        title: pin.title,
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: isHighlighted ? 13 : pin.visited ? 9 : 10,
          fillColor: pin.visited ? '#10b981' : '#f3a99d',
          fillOpacity: pin.visited ? 0.5 : 0.95,
          strokeColor: isHighlighted ? '#51405F' : pin.visited ? '#047857' : '#ffffff',
          strokeWeight: isHighlighted ? 3.5 : 2.5,
        },
      });
      marker.addListener('click', () => {
        setHighlightedPinId(pin.id);
        setSelectedPin(pin);
      });
      return marker;
    });

    return () => {
      markers.forEach((m) => m.setMap(null));
    };
  }, [mapsLoaded, filteredPins, highlightedPinId]);

  const projectToPercent = (lat: number, lng: number) => ({
    left: `${Math.min(92, Math.max(8, ((lng + 180) / 360) * 100))}%`,
    top: `${Math.min(88, Math.max(12, ((90 - lat) / 180) * 100))}%`,
  });

  const handleToggleVisited = (pin: MapPinEntry) => {
    const nextStatus = pin.visited ? 'active' : 'completed';
    updateItem(pin.item.id, {
      status: nextStatus,
      completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
    });
    setSelectedPin({ ...pin, visited: !pin.visited });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum-700 flex items-center gap-3">
            <MapIcon className="w-7 h-7 text-coral-400" />
            Our World Map
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Add a place once, enrich it in Wishlist, and check it off together
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${allPins.length})` },
            { id: 'planned', label: 'Planned 📍' },
            { id: 'visited', label: 'Visited ✓' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as typeof filter)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold border transition-colors ${
                filter === f.id
                  ? 'bg-plum-700 border-plum-700 text-white shadow-sm'
                  : 'bg-white border-[#EFE2D4] text-stone-600 hover:bg-peach-50'
              }`}
            >
              {f.label}
            </button>
          ))}

          <button
            onClick={() => setIsAddPlaceOpen(true)}
            className="px-4 py-2 bg-coral-400 hover:bg-rose-500 text-white text-xs font-semibold rounded-2xl shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Place
          </button>
        </div>
      </div>

      {/* Main Split: 60% Map + 40% Pinned Places */}
      <div className="flex flex-col lg:flex-row gap-6 items-stretch">
        {/* 60% Map Panel */}
        <div className="w-full lg:w-[60%] bg-white rounded-3xl border border-[#EFE2D4] shadow-sm overflow-hidden flex flex-col min-h-[460px]">
          {mapsApiKey && !mapsError ? (
            <div ref={mapContainerRef} className="w-full flex-1 min-h-[460px]" />
          ) : (
            <div className="flex-1 flex flex-col justify-between p-6 bg-gradient-to-br from-babyblue-50 via-[#FFF9F0] to-mint-50 relative overflow-hidden">
              <div className="relative flex-1 min-h-[300px] rounded-2xl border border-[#EFE2D4] bg-[#FBF6EE] overflow-hidden shadow-inner">
                <div
                  className="absolute inset-0 opacity-30 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #dfd4c8 1px, transparent 1px), linear-gradient(to bottom, #dfd4c8 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />

                {filteredPins.map((pin) => {
                  const pos = projectToPercent(pin.lat, pin.lng);
                  const isHighlighted = highlightedPinId === pin.id;
                  return (
                    <motion.button
                      key={pin.id}
                      layoutId={`pin-${pin.id}`}
                      type="button"
                      onClick={() => {
                        setHighlightedPinId(pin.id);
                        setSelectedPin(pin);
                      }}
                      style={pos}
                      whileHover={{ scale: 1.2 }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group z-10"
                      title={pin.title}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shadow-md border-2 transition-all ${
                          isHighlighted ? 'ring-4 ring-plum-700/30 scale-110 ' : ''
                        }${
                          pin.visited
                            ? 'bg-mint-100 border-emerald-600 text-emerald-700'
                            : 'bg-coral-400 border-white text-white'
                        }`}
                      >
                        {pin.visited ? <CheckCircle2 className="w-4 h-4" /> : <MapPin className="w-3.5 h-3.5" />}
                      </div>
                    </motion.button>
                  );
                })}

                {filteredPins.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                    <Compass className="w-10 h-10 text-stone-300 mb-2" />
                    <p className="text-xs font-semibold text-stone-600">No pins in this view</p>
                    <button
                      onClick={() => setIsAddPlaceOpen(true)}
                      className="mt-3 px-4 py-2 bg-plum-700 text-white text-xs font-semibold rounded-xl"
                    >
                      + Add Place
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-white/95 border border-butter-100 flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-stone-600 space-y-1">
                  <p className="font-semibold text-charcoal">
                    {mapsError || 'Google Maps API Key Not Configured — Scrapbook Atlas Preview'}
                  </p>
                  <p>
                    Add <code className="bg-peach-50 px-1.5 py-0.5 rounded text-plum-700">VITE_GOOGLE_MAPS_API_KEY</code> to{' '}
                    <code className="bg-peach-50 px-1.5 py-0.5 rounded text-plum-700">.env</code> (Maps JavaScript API + Places API enabled) for live Google Maps & automatic place lookup.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="px-5 py-3 bg-[#FFF9F0] border-t border-[#EFE2D4] flex items-center justify-between text-xs text-stone-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-coral-400 inline-block" /> Planned
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full border-2 border-emerald-600 bg-mint-100 inline-block" /> Visited
              </span>
            </div>
            <span className="text-[11px] text-stone-400">Click any pin to preview</span>
          </div>
        </div>

        {/* 40% Pinned Places Panel */}
        <div className="w-full lg:w-[40%] bg-white rounded-3xl border border-[#EFE2D4] shadow-sm p-5 flex flex-col max-h-[560px]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg font-bold text-plum-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-coral-400" />
              Pinned Places ({filteredPins.length})
            </h2>
          </div>

          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pinned places..."
              className="w-full text-xs pl-8 pr-3 py-2 bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl focus:outline-none focus:ring-2 focus:ring-blush-200"
            />
          </div>

          {filteredPins.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-xs text-stone-500">
              No matching places found.
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredPins.map((pin) => {
                const isHighlighted = highlightedPinId === pin.id;
                return (
                  <motion.div
                    key={pin.id}
                    layoutId={`pin-card-${pin.id}`}
                    onMouseEnter={() => setHighlightedPinId(pin.id)}
                    onClick={() => {
                      setHighlightedPinId(pin.id);
                      setSelectedPin(pin);
                    }}
                    className={`cursor-pointer w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                      isHighlighted
                        ? 'bg-peach-50 border-coral-300 shadow-xs'
                        : 'bg-[#FFF9F0] border-[#EFE2D4] hover:bg-peach-50/50'
                    }`}
                  >
                    <img
                      src={
                        pin.coverImageUrl ||
                        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={pin.title}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            pin.visited ? 'bg-emerald-500' : 'bg-coral-400'
                          }`}
                        />
                        <h3 className="font-serif font-bold text-sm text-plum-700 truncate">{pin.title}</h3>
                      </div>
                      {pin.address && <p className="text-[11px] text-stone-500 truncate mt-0.5">{pin.address}</p>}
                      <span className="text-[10px] font-semibold text-plum-700 bg-lilac-50 px-2 py-0.5 rounded-full inline-block mt-1">
                        {pin.subtitle}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pin-to-Story Overlay */}
      <AnimatePresence>
        {selectedPin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPin(null)}
              className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
            />
            <motion.div
              layoutId={`pin-card-${selectedPin.id}`}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="relative bg-[#FFF9F0] rounded-3xl border border-[#EFE2D4] shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="relative h-52 bg-peach-50">
                <img
                  src={
                    selectedPin.coverImageUrl ||
                    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80'
                  }
                  alt={selectedPin.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/75 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelectedPin(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5 ${
                      selectedPin.visited ? 'bg-emerald-500/90' : 'bg-coral-400/95'
                    }`}
                  >
                    {selectedPin.visited ? 'Visited Together ✓' : 'Planned Destination'}
                  </span>
                  <h2 className="font-serif text-2xl font-bold">{selectedPin.title}</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {selectedPin.address && (
                  <p className="text-xs text-stone-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-coral-400" />
                    {selectedPin.address}
                  </p>
                )}

                {selectedPin.item.description && (
                  <p className="text-sm text-charcoal leading-relaxed">{selectedPin.item.description}</p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleVisited(selectedPin)}
                    className={`px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
                      selectedPin.visited
                        ? 'bg-mint-100 border-emerald-300 text-emerald-800'
                        : 'bg-white border-[#EFE2D4] text-plum-700 hover:bg-mint-50'
                    }`}
                  >
                    {selectedPin.visited ? '✓ Visited (Click to mark Planned)' : 'Mark as Visited'}
                  </button>

                  {memoryRecords.some((m) => m.linkedItemId === selectedPin.item.id) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPin(null);
                        navigate('/memories');
                      }}
                      className="px-3 py-1.5 rounded-xl font-semibold bg-blush-100 text-plum-700 flex items-center gap-1"
                    >
                      <Camera className="w-3.5 h-3.5" /> View Memories
                    </button>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  {selectedPin.item.mapUrl && (
                    <a
                      href={selectedPin.item.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-2.5 border border-[#EFE2D4] bg-white hover:bg-peach-50 rounded-2xl text-xs font-semibold text-plum-700 flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Google Maps
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedPin.item;
                      setSelectedPin(null);
                      onOpenDetails(target);
                    }}
                    className="flex-1 py-2.5 bg-plum-700 hover:bg-plum-800 text-white rounded-2xl text-xs font-semibold shadow-md"
                  >
                    Open in Wishlist →
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AddPlaceModal
        isOpen={isAddPlaceOpen}
        onClose={() => setIsAddPlaceOpen(false)}
        onSelectExisting={(existing) => onOpenDetails(existing)}
      />
    </div>
  );
};

export default WorldMapPage;

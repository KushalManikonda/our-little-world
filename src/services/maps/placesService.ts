// Google Maps Places & Geocoding resolver service
// Never fabricates coordinates: returns explicit NOT_CONFIGURED or ZERO_RESULTS states.

export interface PlaceCandidate {
  placeId: string;
  name: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  country?: string;
}

export type PlaceLookupResult =
  | { status: 'OK'; candidates: PlaceCandidate[] }
  | { status: 'ZERO_RESULTS'; message: string; candidates: [] }
  | { status: 'NOT_CONFIGURED'; message: string; candidates: [] }
  | { status: 'ERROR'; message: string; candidates: [] };

export function getGoogleMapsApiKey(): string | undefined {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  if (!key || key.includes('your-maps-api-key')) return undefined;
  return key.trim();
}

let mapsScriptPromise: Promise<void> | null = null;

export function loadGoogleMapsScript(): Promise<void> {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return Promise.reject(new Error('Google Maps API key is not configured.'));
  }

  if (typeof window !== 'undefined' && (window as unknown as { google?: { maps?: unknown } }).google?.maps) {
    return Promise.resolve();
  }

  if (mapsScriptPromise) return mapsScriptPromise;

  mapsScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-olw-gmaps="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps JS API')));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.olwGmaps = 'true';
    script.onload = () => resolve();
    script.onerror = () => {
      mapsScriptPromise = null;
      reject(new Error('Failed to load Google Maps API. Verify your key and allowed referrers.'));
    };
    document.head.appendChild(script);
  });

  return mapsScriptPromise;
}

interface GeocoderComponent {
  long_name: string;
  types: string[];
}

interface GeocoderResult {
  place_id: string;
  formatted_address: string;
  address_components?: GeocoderComponent[];
  geometry: {
    location: {
      lat: () => number;
      lng: () => number;
    };
  };
}

interface GoogleMapsGlobal {
  maps: {
    Geocoder: new () => {
      geocode: (
        req: { address: string },
        cb: (results: GeocoderResult[] | null, status: string) => void
      ) => void;
    };
    places?: {
      PlacesService: new (node: HTMLElement) => {
        textSearch: (
          req: { query: string },
          cb: (
            results: Array<{
              place_id?: string;
              name?: string;
              formatted_address?: string;
              geometry?: { location?: { lat: () => number; lng: () => number } };
            }> | null,
            status: string
          ) => void
        ) => void;
      };
    };
  };
}

export async function searchPlacesByName(query: string): Promise<PlaceLookupResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { status: 'ZERO_RESULTS', message: 'Please enter a place name.', candidates: [] };
  }

  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return {
      status: 'NOT_CONFIGURED',
      message:
        'Google Maps API key (VITE_GOOGLE_MAPS_API_KEY) is not configured. Automatic location detection requires a valid Google Maps key.',
      candidates: [],
    };
  }

  try {
    await loadGoogleMapsScript();
    const g = (window as unknown as { google?: GoogleMapsGlobal }).google;

    // Prefer PlacesService.textSearch for rich POI names (landmarks, cafes, restaurants)
    if (g?.maps?.places?.PlacesService) {
      const dummyDiv = document.createElement('div');
      const placesService = new g.maps.places.PlacesService(dummyDiv);
      const placesResult = await new Promise<PlaceCandidate[] | null>((resolve) => {
        placesService.textSearch({ query: trimmed }, (results, status) => {
          if (status === 'OK' && results && results.length > 0) {
            const mapped: PlaceCandidate[] = results
              .filter((r) => r.geometry?.location)
              .slice(0, 6)
              .map((r) => ({
                placeId: r.place_id || `${r.name}-${r.geometry!.location!.lat()}`,
                name: r.name || trimmed,
                formattedAddress: r.formatted_address || '',
                lat: r.geometry!.location!.lat(),
                lng: r.geometry!.location!.lng(),
              }));
            resolve(mapped);
          } else {
            resolve(null);
          }
        });
      });

      if (placesResult && placesResult.length > 0) {
        return { status: 'OK', candidates: placesResult };
      }
    }

    // Fallback to Google Maps Geocoder
    if (g?.maps?.Geocoder) {
      const geocoder = new g.maps.Geocoder();
      const geoResults = await new Promise<PlaceCandidate[] | null>((resolve) => {
        geocoder.geocode({ address: trimmed }, (results, status) => {
          if (status === 'OK' && results && results.length > 0) {
            const mapped: PlaceCandidate[] = results.slice(0, 6).map((r) => {
              const countryComp = r.address_components?.find((c) => c.types.includes('country'));
              return {
                placeId: r.place_id,
                name: trimmed,
                formattedAddress: r.formatted_address,
                lat: r.geometry.location.lat(),
                lng: r.geometry.location.lng(),
                country: countryComp?.long_name,
              };
            });
            resolve(mapped);
          } else {
            resolve(null);
          }
        });
      });

      if (geoResults && geoResults.length > 0) {
        return { status: 'OK', candidates: geoResults };
      }
    }

    return {
      status: 'ZERO_RESULTS',
      message: `Could not find a geographical location matching "${trimmed}". Try adding a city or country name.`,
      candidates: [],
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: err instanceof Error ? err.message : 'Unable to resolve location right now.',
      candidates: [],
    };
  }
}

export function isNearbyCoords(lat1: number, lng1: number, lat2: number, lng2: number, thresholdDeg = 0.002): boolean {
  return Math.abs(lat1 - lat2) <= thresholdDeg && Math.abs(lng1 - lng2) <= thresholdDeg;
}

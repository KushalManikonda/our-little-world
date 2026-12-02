import React, { useState } from 'react';
import { X, MapPin, Search, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { searchPlacesByName, PlaceCandidate } from '@/services/maps/placesService';
import { WishlistItem } from '@/types';

interface AddPlaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectExisting?: (item: WishlistItem) => void;
  onCreated?: (item: WishlistItem) => void;
}

export const AddPlaceModal: React.FC<AddPlaceModalProps> = ({
  isOpen,
  onClose,
  onSelectExisting,
  onCreated,
}) => {
  const { findDuplicatePlace, addQuickPlace } = useApp();

  const [placeName, setPlaceName] = useState('');
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState<PlaceCandidate[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateItem, setDuplicateItem] = useState<WishlistItem | null>(null);
  const [pendingCandidate, setPendingCandidate] = useState<PlaceCandidate | null>(null);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setPlaceName('');
    setCandidates([]);
    setErrorMsg(null);
    setDuplicateItem(null);
    setPendingCandidate(null);
    onClose();
  };

  const finalizePlace = (candidate: PlaceCandidate, skipDuplicateCheck = false) => {
    if (!skipDuplicateCheck) {
      const dup = findDuplicatePlace(
        candidate.name || placeName,
        candidate.placeId,
        candidate.lat,
        candidate.lng
      );
      if (dup) {
        setDuplicateItem(dup);
        setPendingCandidate(candidate);
        return;
      }
    }

    const created = addQuickPlace({
      title: candidate.name || placeName.trim(),
      lat: candidate.lat,
      lng: candidate.lng,
      formattedAddress: candidate.formattedAddress,
      googlePlaceId: candidate.placeId,
      category: 'unclassified',
    });
    onCreated?.(created);
    resetAndClose();
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeName.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setCandidates([]);
    setDuplicateItem(null);
    setPendingCandidate(null);

    const result = await searchPlacesByName(placeName);
    setLoading(false);

    if (result.status === 'OK') {
      if (result.candidates.length === 1) {
        finalizePlace(result.candidates[0]);
      } else {
        setCandidates(result.candidates);
      }
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="bg-[#FFF9F0] border border-[#EFE2D4] rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-peach-100 to-blush-100 border-b border-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white flex items-center justify-center text-plum-700 shadow-2xs">
              <MapPin className="w-5 h-5 text-coral-400" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-xl text-plum-700">Add a Place</h2>
              <p className="text-xs text-stone-600">Just enter a place name — we’ll pin it & sync to Wishlist</p>
            </div>
          </div>
          <button onClick={resetAndClose} className="p-2 rounded-full bg-white/70 hover:bg-white text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <form onSubmit={handleLookup} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">Place Name *</label>
              <div className="flex gap-2">
                <input
                  required
                  autoFocus
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                  placeholder="e.g. Eiffel Tower, Charminar, Kyoto..."
                  className="flex-1 text-sm bg-white border border-[#EFE2D4] rounded-2xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-blush-200"
                />
                <button
                  type="submit"
                  disabled={loading || !placeName.trim()}
                  className="px-4 py-2.5 bg-plum-700 hover:bg-plum-800 disabled:opacity-50 text-white text-xs font-semibold rounded-2xl shadow-md flex items-center gap-1.5 shrink-0"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>{loading ? 'Finding...' : 'Add'}</span>
                </button>
              </div>
            </div>
          </form>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Location could not be resolved</p>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Disambiguation List */}
          {candidates.length > 1 && !duplicateItem && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-plum-700">Multiple matches found — select one:</p>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {candidates.map((c) => (
                  <button
                    key={c.placeId}
                    type="button"
                    onClick={() => finalizePlace(c)}
                    className="w-full text-left p-3 rounded-2xl bg-white hover:bg-peach-50 border border-[#EFE2D4] transition-colors flex items-start gap-2.5"
                  >
                    <MapPin className="w-4 h-4 text-coral-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-charcoal">{c.name}</p>
                      <p className="text-[11px] text-stone-500 truncate">{c.formattedAddress}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Duplicate Detection Prompt */}
          {duplicateItem && pendingCandidate && (
            <div className="p-4 rounded-2xl bg-lilac-50 border border-lilac-200 space-y-3">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-plum-700 shrink-0 mt-0.5" />
                <div className="text-xs text-charcoal">
                  <p className="font-bold text-plum-700">Already pinned: "{duplicateItem.title}"</p>
                  <p className="text-stone-600 mt-0.5">
                    This place is already in your shared Wishlist & World Map.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectExisting?.(duplicateItem);
                    resetAndClose();
                  }}
                  className="flex-1 py-2 bg-plum-700 text-white text-xs font-semibold rounded-xl"
                >
                  Open Existing
                </button>
                <button
                  type="button"
                  onClick={() => finalizePlace(pendingCandidate, true)}
                  className="flex-1 py-2 bg-white border border-lilac-200 text-plum-700 text-xs font-semibold rounded-xl"
                >
                  Pin Separately
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

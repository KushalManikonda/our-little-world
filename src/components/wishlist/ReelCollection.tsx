import React, { useState } from 'react';
import { Film, Plus, Trash2, ExternalLink, AlertCircle } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { ReelLink } from '@/types';

interface ReelCollectionProps {
  linkedItemId?: string;
  linkedEventId?: string;
}

const MAX_REELS = 10;

function detectPlatform(url: string): ReelLink['platform'] {
  const lower = url.toLowerCase();
  if (lower.includes('instagram.com') || lower.includes('instagr.am')) return 'instagram';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('tiktok.com')) return 'tiktok';
  return 'other';
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const v = parsed.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

const PLATFORM_STYLES: Record<ReelLink['platform'], { label: string; bg: string; text: string }> = {
  instagram: { label: 'Instagram', bg: 'bg-pink-100', text: 'text-pink-700' },
  youtube: { label: 'YouTube', bg: 'bg-red-100', text: 'text-red-700' },
  tiktok: { label: 'TikTok', bg: 'bg-stone-900', text: 'text-white' },
  other: { label: 'Video Link', bg: 'bg-sage-100', text: 'text-sage-700' },
};

export const ReelCollection: React.FC<ReelCollectionProps> = ({ linkedItemId, linkedEventId }) => {
  const { getReelLinksForItem, getReelLinksForEvent, addReelLink, deleteReelLink, currentUser } = useApp();

  const reels = linkedItemId
    ? getReelLinksForItem(linkedItemId)
    : linkedEventId
      ? getReelLinksForEvent(linkedEventId)
      : [];

  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAtLimit = reels.length >= MAX_REELS;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isAtLimit) {
      setError(`Maximum ${MAX_REELS} reels reached for this item.`);
      return;
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;

    try {
      new URL(trimmedUrl);
    } catch {
      setError('Please enter a valid URL starting with https://');
      return;
    }

    const created = addReelLink({
      workspaceId: 'ws-default',
      url: trimmedUrl,
      platform: detectPlatform(trimmedUrl),
      title: title.trim() || undefined,
      note: note.trim() || undefined,
      savedBy: currentUser.id,
      linkedItemId,
      linkedEventId,
    });

    if (!created) {
      setError(`Limit reached: max ${MAX_REELS} reels per item.`);
      return;
    }

    setUrl('');
    setTitle('');
    setNote('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-stone-800 flex items-center gap-2">
            Saved Reels & Short Videos
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              isAtLimit ? 'bg-amber-100 text-amber-800' : 'bg-sage-100 text-sage-700'
            }`}>
              {reels.length}/{MAX_REELS}
            </span>
          </h3>
          <p className="text-xs text-stone-500">Save inspiring Instagram Reels, YouTube Shorts, or TikToks by URL</p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          disabled={isAtLimit && !showForm}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
            isAtLimit
              ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
              : 'bg-sage-500 hover:bg-sage-600 text-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Reel
        </button>
      </div>

      {isAtLimit && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>You’ve reached the maximum of {MAX_REELS} saved reels for this item. Remove one to add another.</span>
        </div>
      )}

      {showForm && !isAtLimit && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded-xl border border-cream-200 space-y-3">
          {error && (
            <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-lg border border-rose-200">{error}</p>
          )}
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Reel / Video URL *</label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.instagram.com/reel/... or https://youtube.com/shorts/..."
              className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
            {url.trim() && (
              <p className="text-[11px] text-stone-500 mt-1">
                Detected platform: <strong className="capitalize">{detectPlatform(url)}</strong>
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Title (Optional)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Must-try Matcha cafe tour"
                className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Note (Optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Check timestamp 0:25 for patio view"
                className="w-full text-xs bg-cream-50 border border-cream-300 rounded-lg px-3 py-2 text-stone-800"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-xs text-stone-600 hover:bg-stone-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-lg"
            >
              Save Reel Link
            </button>
          </div>
        </form>
      )}

      {reels.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-cream-200">
          <Film className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <p className="text-xs text-stone-500">No reels saved yet. Paste a link from Instagram, YouTube, or TikTok.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {reels.map((reel) => {
            const badge = PLATFORM_STYLES[reel.platform];
            const ytEmbed = reel.platform === 'youtube' ? getYouTubeEmbedUrl(reel.url) : null;

            return (
              <div key={reel.id} className="bg-white rounded-xl border border-cream-200 p-3 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}>
                    {badge.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <a
                      href={reel.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1 text-stone-400 hover:text-sage-600 rounded"
                      title="Open original reel"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteReelLink(reel.id)}
                      className="p-1 text-stone-400 hover:text-rose-500 rounded"
                      title="Remove reel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {ytEmbed ? (
                  <div className="aspect-video rounded-lg overflow-hidden bg-stone-900">
                    <iframe
                      src={ytEmbed}
                      title={reel.title || 'YouTube Reel'}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <a
                    href={reel.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block p-3 rounded-lg bg-cream-50 hover:bg-cream-100 border border-cream-200 transition-colors"
                  >
                    <p className="text-xs font-semibold text-stone-800 truncate">{reel.title || reel.url}</p>
                    <p className="text-[11px] text-sage-600 mt-1 flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> Open on {badge.label}
                    </p>
                  </a>
                )}

                {reel.title && ytEmbed && (
                  <p className="text-xs font-semibold text-stone-800 truncate">{reel.title}</p>
                )}
                {reel.note && (
                  <p className="text-[11px] text-stone-600 italic">"{reel.note}"</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

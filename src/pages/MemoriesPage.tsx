import React, { useMemo, useState } from 'react';
import {
  Camera,
  Calendar,
  Plus,
  Search,
  Grid,
  Clock,
  Video,
  Mic,
  MapPin,
  Trash2,
  X,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { MemoryRecord, WishlistItem } from '@/types';

interface MemoriesPageProps {
  onOpenDetails: (item: WishlistItem) => void;
  onOpenAddMemoryModal: () => void;
}

export const MemoriesPage: React.FC<MemoriesPageProps> = ({
  onOpenDetails,
  onOpenAddMemoryModal,
}) => {
  const { memoryRecords, items, expenses, deleteMemoryRecord, currentUser, partnerUser } = useApp();

  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video' | 'audio'>('all');
  const [uploaderFilter, setUploaderFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMemory, setSelectedMemory] = useState<MemoryRecord | null>(null);

  const filteredMemories = useMemo(() => {
    return memoryRecords
      .filter((m) => {
        if (mediaFilter !== 'all') {
          if (!m.attachments.some((a) => a.mediaKind === mediaFilter)) return false;
        }
        if (uploaderFilter !== 'all' && m.uploadedBy !== uploaderFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = m.title?.toLowerCase().includes(q);
          const matchCaption = m.caption?.toLowerCase().includes(q);
          const matchLoc = m.location?.toLowerCase().includes(q);
          const matchTags = m.tags?.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchCaption && !matchLoc && !matchTags) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.experienceDate).getTime() - new Date(a.experienceDate).getTime());
  }, [memoryRecords, mediaFilter, uploaderFilter, searchQuery]);

  const getUploaderName = (id: string) =>
    id === currentUser.id ? currentUser.displayName : partnerUser.displayName;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum-700 tracking-tight">Our Digital Scrapbook</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            <b>Memories</b> preserve moments we’ve already lived — distinct from your planned Wishlist
          </p>
        </div>

        <button
          onClick={onOpenAddMemoryModal}
          className="self-start sm:self-auto px-4 py-2.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold rounded-2xl shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Memory
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl border border-[#EFE2D4] p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, caption, location, or tags..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl focus:outline-none focus:ring-2 focus:ring-blush-200"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mediaFilter}
            onChange={(e) => setMediaFilter(e.target.value as typeof mediaFilter)}
            className="text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2 font-medium text-charcoal"
          >
            <option value="all">All Media ({memoryRecords.length})</option>
            <option value="image">Photos</option>
            <option value="video">Videos</option>
            <option value="audio">Audio / Voice</option>
          </select>

          <select
            value={uploaderFilter}
            onChange={(e) => setUploaderFilter(e.target.value)}
            className="text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl px-3 py-2 font-medium text-charcoal"
          >
            <option value="all">Both Partners</option>
            <option value={currentUser.id}>{currentUser.displayName}</option>
            <option value={partnerUser.id}>{partnerUser.displayName}</option>
          </select>

          <div className="flex items-center bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-white shadow-2xs text-plum-700' : 'text-stone-400'}`}
              title="Gallery Grid"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`p-1.5 rounded-lg ${viewMode === 'timeline' ? 'bg-white shadow-2xs text-plum-700' : 'text-stone-400'}`}
              title="Chronological Timeline"
            >
              <Clock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredMemories.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-[#EFE2D4] space-y-3">
          <Camera className="w-10 h-10 text-blush-200 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-plum-700">No memories match this view</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Click <b>+ Add Memory</b> to upload photos, videos, or voice notes from your favourite moments together.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMemories.map((mem) => {
            const first = mem.attachments[0];
            const linkedItem = items.find((i) => i.id === mem.linkedItemId);
            const linkedExpenses = expenses.filter((e) => e.linkedMemoryId === mem.id);
            const totalSpent = linkedExpenses.reduce((s, e) => s + e.amount, 0);

            return (
              <div
                key={mem.id}
                onClick={() => setSelectedMemory(mem)}
                className="polaroid-card cursor-pointer flex flex-col justify-between group border border-[#F2E6DA]"
              >
                <div>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-blush-50 mb-3">
                    {first?.mediaKind === 'image' && (
                      <img
                        src={first.thumbnailUrl || first.url}
                        alt={mem.title || mem.caption || 'Memory'}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    )}
                    {first?.mediaKind === 'video' && (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-plum-700 text-white gap-2">
                        <Video className="w-8 h-8" />
                        <span className="text-xs font-semibold">Video Memory</span>
                      </div>
                    )}
                    {first?.mediaKind === 'audio' && (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-peach-100 text-plum-700 gap-2">
                        <Mic className="w-8 h-8 text-coral-400" />
                        <span className="text-xs font-semibold">Voice / Audio Memory</span>
                      </div>
                    )}

                    {mem.attachments.length > 1 && (
                      <span className="absolute top-2.5 right-2.5 bg-stone-900/75 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                        +{mem.attachments.length - 1} more
                      </span>
                    )}
                  </div>

                  {mem.title && (
                    <h3 className="font-serif font-bold text-base text-plum-700 mb-1">{mem.title}</h3>
                  )}
                  {mem.caption && (
                    <p className="font-serif text-xs text-stone-700 italic line-clamp-2 mb-2">
                      "{mem.caption}"
                    </p>
                  )}

                  {linkedItem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetails(linkedItem);
                      }}
                      className="text-left text-xs font-semibold text-plum-700 hover:underline block truncate mb-1"
                    >
                      📍 {linkedItem.title}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-[#F7EFE6] text-[10px] text-stone-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(mem.experienceDate)}
                  </span>
                  <div className="flex items-center gap-2">
                    {totalSpent > 0 && (
                      <span className="text-plum-700 font-semibold">{formatCurrency(totalSpent)}</span>
                    )}
                    <span>by {getUploaderName(mem.uploadedBy)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Chronological Timeline View */
        <div className="relative pl-6 border-l-2 border-blush-200 space-y-6 max-w-3xl">
          {filteredMemories.map((mem) => {
            const first = mem.attachments[0];
            return (
              <div
                key={mem.id}
                onClick={() => setSelectedMemory(mem)}
                className="relative bg-white rounded-3xl border border-[#EFE2D4] p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row gap-4"
              >
                <div className="w-3 h-3 rounded-full bg-coral-400 border-2 border-white shadow-sm absolute -left-[31px] top-6" />
                {first?.mediaKind === 'image' && (
                  <img
                    src={first.thumbnailUrl || first.url}
                    alt={mem.title || 'Memory'}
                    className="w-full sm:w-32 h-28 rounded-2xl object-cover shrink-0"
                  />
                )}
                <div className="flex-1 space-y-1">
                  <span className="text-[11px] font-semibold text-coral-400">{formatDate(mem.experienceDate)}</span>
                  <h3 className="font-serif font-bold text-base text-plum-700">{mem.title || 'Shared Moment'}</h3>
                  {mem.caption && <p className="text-xs text-stone-600 italic">"{mem.caption}"</p>}
                  {mem.location && (
                    <p className="text-[11px] text-stone-500 flex items-center gap-1 pt-1">
                      <MapPin className="w-3 h-3" /> {mem.location}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox / Media Player */}
      {selectedMemory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/75 backdrop-blur-sm">
          <div className="bg-[#FFF9F0] rounded-3xl border border-[#EFE2D4] w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-plum-700">
                  {selectedMemory.title || 'Scrapbook Memory'}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {formatDate(selectedMemory.experienceDate)}
                  {selectedMemory.location ? ` • ${selectedMemory.location}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    deleteMemoryRecord(selectedMemory.id);
                    setSelectedMemory(null);
                  }}
                  className="p-2 rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
                  title="Delete memory"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedMemory(null)}
                  className="p-2 rounded-full bg-white border border-[#EFE2D4] text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {selectedMemory.attachments.map((att) => (
                <div key={att.id} className="bg-white rounded-2xl p-2 border border-[#EFE2D4]">
                  {att.mediaKind === 'image' && (
                    <img src={att.url} alt={att.fileName} className="w-full max-h-[60vh] object-contain rounded-xl" />
                  )}
                  {att.mediaKind === 'video' && (
                    <video src={att.url} controls className="w-full max-h-[60vh] rounded-xl bg-black" />
                  )}
                  {att.mediaKind === 'audio' && (
                    <div className="p-4 flex flex-col gap-2">
                      <span className="text-xs font-semibold text-plum-700">{att.fileName}</span>
                      <audio src={att.url} controls className="w-full" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {selectedMemory.caption && (
              <p className="font-serif italic text-sm text-charcoal bg-white p-4 rounded-2xl border border-[#EFE2D4]">
                "{selectedMemory.caption}"
              </p>
            )}

            {expenses.filter((e) => e.linkedMemoryId === selectedMemory.id).length > 0 && (
              <div className="bg-mint-50 rounded-2xl p-4 border border-mint-100 space-y-1.5">
                <p className="text-xs font-bold text-plum-700 flex items-center gap-1.5">
                  <Wallet className="w-4 h-4" /> Associated Expenses
                </p>
                {expenses
                  .filter((e) => e.linkedMemoryId === selectedMemory.id)
                  .map((e) => (
                    <div key={e.id} className="flex justify-between text-xs text-charcoal">
                      <span>{e.title}</span>
                      <span className="font-bold">{formatCurrency(e.amount, e.currency)}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

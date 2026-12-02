import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Plus, Lock, Gift, Calendar, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';

export const BehindTheSurprisePage: React.FC = () => {
  const { surprises, surpriseJournal, addJournalEntry, currentUser, partnerUser } = useApp();
  const [selectedSurpriseId, setSelectedSurpriseId] = useState<string>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form state
  const [surpriseId, setSurpriseId] = useState<string>(surprises[0]?.id ?? '');
  const [milestone, setMilestone] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Strict owner isolation: only journal entries created by currentUser for their own surprises
  const ownedIds = new Set(surprises.map((s) => s.id));
  const ownJournal = surpriseJournal
    .filter((entry) => entry.createdBy === currentUser.id && ownedIds.has(entry.surpriseId))
    .filter((entry) => selectedSurpriseId === 'all' || entry.surpriseId === selectedSurpriseId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = surpriseId || surprises[0]?.id;
    if (!targetId || !content.trim()) return;

    addJournalEntry({
      surpriseId: targetId,
      createdBy: currentUser.id,
      milestone: milestone.trim() || undefined,
      content: content.trim(),
      imageUrl: imageUrl.trim() || undefined,
    });

    setMilestone('');
    setContent('');
    setImageUrl('');
    setIsAddOpen(false);
  };

  return (
    <div>
      {/* Privacy Banner */}
      <div className="mb-6 p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-start gap-3">
        <Lock className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-purple-800">Private Preparation Journal</p>
          <p className="text-xs text-purple-600 mt-0.5">
            Capture behind-the-scenes thoughts, receipts, and sneak-peek photos as you prepare surprises for{' '}
            <strong>{partnerUser.displayName}</strong>. Completely hidden from them until you choose to share.
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 flex items-center gap-3">
            <Compass className="w-7 h-7 text-purple-500" />
            Behind the Surprise
          </h1>
          <p className="text-stone-500 text-sm mt-1">Chronological journal of your secret planning moments</p>
        </div>

        <div className="flex items-center gap-2">
          {surprises.length > 0 && (
            <button
              onClick={() => {
                setSurpriseId(selectedSurpriseId !== 'all' ? selectedSurpriseId : surprises[0].id);
                setIsAddOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-purple-500 hover:bg-purple-600 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
            >
              <Plus className="w-4 h-4" />
              Log Moment
            </button>
          )}
        </div>
      </div>

      {surprises.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-100 p-12 text-center">
          <div className="text-5xl mb-3">🤫</div>
          <h3 className="font-serif text-xl font-semibold text-stone-700 mb-2">No active surprises yet</h3>
          <p className="text-sm text-stone-500 mb-6">
            Create a Secret Surprise first, then log your behind-the-scenes planning journey here.
          </p>
          <Link
            to="/surprises"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-semibold text-sm shadow-md transition-colors"
          >
            <Gift className="w-4 h-4" />
            Go to Secret Surprises
          </Link>
        </div>
      ) : (
        <>
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4">
            <button
              onClick={() => setSelectedSurpriseId('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                selectedSurpriseId === 'all'
                  ? 'bg-purple-500 border-purple-600 text-white'
                  : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              All Surprises ({surprises.length})
            </button>
            {surprises.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSurpriseId(s.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                  selectedSurpriseId === s.id
                    ? 'bg-purple-500 border-purple-600 text-white'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          {/* Timeline */}
          {ownJournal.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-100 p-10 text-center">
              <Sparkles className="w-8 h-8 text-purple-300 mx-auto mb-2" />
              <p className="text-sm text-stone-500">No journal entries logged for this surprise yet.</p>
            </div>
          ) : (
            <div className="relative pl-6 border-l-2 border-purple-200 space-y-6">
              {ownJournal.map((entry) => {
                const parentSurprise = surprises.find((s) => s.id === entry.surpriseId);
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative bg-white rounded-2xl border border-stone-100 shadow-sm p-5"
                  >
                    <div className="w-3 h-3 rounded-full bg-purple-500 border-2 border-white shadow-sm absolute -left-[31px] top-6" />

                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        {parentSurprise && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700">
                            {parentSurprise.title}
                          </span>
                        )}
                        {entry.milestone && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            {entry.milestone}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-stone-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(entry.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap">{entry.content}</p>

                    {entry.imageUrl && (
                      <img
                        src={entry.imageUrl}
                        alt={entry.milestone || 'Preparation snapshot'}
                        className="mt-3 rounded-xl max-h-64 w-full object-cover border border-stone-100"
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Add Entry Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAddOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4"
            >
              <h2 className="font-serif text-xl font-bold text-stone-800">Log Preparation Moment</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Surprise *
                  </label>
                  <select
                    required
                    value={surpriseId}
                    onChange={(e) => setSurpriseId(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  >
                    {surprises.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Milestone Tag (Optional)
                  </label>
                  <input
                    value={milestone}
                    onChange={(e) => setMilestone(e.target.value)}
                    placeholder="e.g. Ordered gift, Booked venue"
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Journal Note *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write how the planning went today..."
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">
                    Sneak-Peek Photo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm font-semibold shadow-md transition-colors"
                  >
                    Save Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BehindTheSurprisePage;

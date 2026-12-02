import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cake, Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { BirthdayEntry } from '@/types';

interface BirthdayModalProps {
  entry?: BirthdayEntry | null;
  defaultSubjectId?: string;
  onClose: () => void;
  onSave: (data: Partial<BirthdayEntry>) => void;
  users: Array<{ id: string; name: string }>;
}

const BirthdayModal: React.FC<BirthdayModalProps> = ({
  entry, defaultSubjectId, onClose, onSave, users,
}) => {
  const [subjectUserId, setSubjectUserId] = useState(entry?.subjectUserId ?? defaultSubjectId ?? users[0]?.id ?? '');
  const [year, setYear] = useState(entry?.year?.toString() ?? new Date().getFullYear().toString());
  const [birthdayDate, setBirthdayDate] = useState(entry?.birthdayDate ?? '');
  const [title, setTitle] = useState(entry?.title ?? '');
  const [letter, setLetter] = useState(entry?.letter ?? '');
  const [celebrationDetails, setCelebrationDetails] = useState(entry?.celebrationDetails ?? '');
  const [giftsGiven, setGiftsGiven] = useState(entry?.giftsGiven ?? '');
  const [giftsReceived, setGiftsReceived] = useState(entry?.giftsReceived ?? '');
  const [favoriteMoments, setFavoriteMoments] = useState(entry?.favoriteMoments ?? '');
  const [expenditure, setExpenditure] = useState(entry?.expenditure?.toString() ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      subjectUserId,
      year: parseInt(year),
      birthdayDate,
      title: title.trim(),
      letter: letter.trim() || undefined,
      celebrationDetails: celebrationDetails.trim() || undefined,
      giftsGiven: giftsGiven.trim() || undefined,
      giftsReceived: giftsReceived.trim() || undefined,
      favoriteMoments: favoriteMoments.trim() || undefined,
      expenditure: expenditure ? parseFloat(expenditure) : undefined,
      photos: entry?.photos ?? [],
      isPrivate: false,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-stone-100 bg-gradient-to-r from-pink-50 to-rose-50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
              <Cake className="w-5 h-5 text-pink-500" />
            </div>
            <h2 className="font-serif text-xl font-bold text-stone-800">
              {entry ? 'Edit Birthday Entry' : 'Add Birthday Memory'}
            </h2>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Whose Birthday</label>
            <div className="grid grid-cols-2 gap-2">
              {users.map((u) => (
                <button
                  key={u.id} type="button"
                  onClick={() => setSubjectUserId(u.id)}
                  className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                    subjectUserId === u.id
                      ? 'bg-pink-100 text-pink-700 border-pink-300'
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {u.name}'s 🎂
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Year</label>
              <input
                type="number" min="2000" max="2100" required
                value={year} onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Date</label>
              <input
                type="date" value={birthdayDate} onChange={(e) => setBirthdayDate(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Title *</label>
            <input
              required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., The Magical 23rd 🎉"
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Birthday Letter</label>
            <textarea
              value={letter} onChange={(e) => setLetter(e.target.value)} rows={4}
              placeholder="Write a heartfelt letter for this birthday..."
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Celebration Details</label>
            <textarea
              value={celebrationDetails} onChange={(e) => setCelebrationDetails(e.target.value)} rows={2}
              placeholder="How did you celebrate? Where did you go?"
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Gifts Given</label>
              <textarea
                value={giftsGiven} onChange={(e) => setGiftsGiven(e.target.value)} rows={2}
                placeholder="Gifts you gave..."
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Gifts Received</label>
              <textarea
                value={giftsReceived} onChange={(e) => setGiftsReceived(e.target.value)} rows={2}
                placeholder="Gifts received..."
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Favourite Moments</label>
            <textarea
              value={favoriteMoments} onChange={(e) => setFavoriteMoments(e.target.value)} rows={2}
              placeholder="The best moments from this birthday..."
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Total Spent (₹)</label>
            <input
              type="number" min="0" value={expenditure} onChange={(e) => setExpenditure(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50">Cancel</button>
            <button type="submit" className="flex-1 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-sm font-semibold shadow-md transition-colors">
              {entry ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export const BirthdayDiariesPage: React.FC = () => {
  const { birthdayEntries, addBirthdayEntry, updateBirthdayEntry, deleteBirthdayEntry, currentUser, partnerUser } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<BirthdayEntry | null>(null);
  const [defaultSubjectId, setDefaultSubjectId] = useState<string>(currentUser.id);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());

  const users = [currentUser, partnerUser]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((u) => ({ id: u.id, name: u.displayName }));

  const handleSave = (data: Partial<BirthdayEntry>) => {
    if (editingEntry) {
      updateBirthdayEntry(editingEntry.id, data);
    } else {
      addBirthdayEntry({
        workspaceId: 'shared',
        createdBy: currentUser.id,
        subjectUserId: data.subjectUserId ?? 'user1',
        year: data.year ?? new Date().getFullYear(),
        birthdayDate: data.birthdayDate ?? '',
        title: data.title ?? '',
        letter: data.letter,
        celebrationDetails: data.celebrationDetails,
        giftsGiven: data.giftsGiven,
        giftsReceived: data.giftsReceived,
        favoriteMoments: data.favoriteMoments,
        expenditure: data.expenditure,
        photos: [],
        isPrivate: false,
      });
    }
    setEditingEntry(null);
  };

  const toggleExpand = (id: string) => {
    setExpandedEntries((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 flex items-center gap-3">
            <Cake className="w-7 h-7 text-pink-500" />
            Birthday Diaries
          </h1>
          <p className="text-stone-500 text-sm mt-1">Memories from every celebration ✨</p>
        </div>
        <button
          onClick={() => { setEditingEntry(null); setDefaultSubjectId(users[0].id); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-pink-500 hover:bg-pink-600 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Memory
        </button>
      </div>

      {/* Two-column section for each person */}
      <div className="space-y-10">
        {users.map((user) => {
          const entries = birthdayEntries
            .filter((e) => e.subjectUserId === user.id)
            .sort((a, b) => b.year - a.year);
          return (
            <section key={user.id}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold text-stone-700 flex items-center gap-2">
                  🎂 {user.name}'s Birthdays
                </h2>
                <button
                  onClick={() => { setEditingEntry(null); setDefaultSubjectId(user.id); setIsModalOpen(true); }}
                  className="text-xs font-medium text-pink-600 hover:text-pink-800 flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add {new Date().getFullYear()} entry
                </button>
              </div>

              {entries.length === 0 ? (
                <div className="bg-pink-50/50 border border-dashed border-pink-200 rounded-2xl p-8 text-center">
                  <div className="text-4xl mb-2">🎁</div>
                  <p className="text-stone-500 text-sm">No birthday memories yet for {user.name}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries.map((entry) => {
                    const isExpanded = expandedEntries.has(entry.id);
                    return (
                      <motion.div
                        key={entry.id}
                        className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden"
                      >
                        <div
                          className="flex items-center gap-4 p-4 cursor-pointer hover:bg-stone-50 transition-colors"
                          onClick={() => toggleExpand(entry.id)}
                        >
                          <div className="w-12 h-12 rounded-xl bg-pink-100 flex flex-col items-center justify-center shrink-0">
                            <Cake className="w-5 h-5 text-pink-400" />
                            <span className="text-[9px] text-pink-500 font-bold mt-0.5">{entry.year}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-serif font-bold text-stone-800 truncate">{entry.title}</h3>
                            {entry.birthdayDate && (
                              <p className="text-xs text-stone-500">
                                {new Date(entry.birthdayDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {entry.expenditure && (
                              <span className="text-xs text-stone-500 font-medium">₹{entry.expenditure.toLocaleString()}</span>
                            )}
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="border-t border-stone-100"
                            >
                              <div className="p-4 space-y-3">
                                {entry.letter && (
                                  <div>
                                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">Birthday Letter</p>
                                    <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap italic bg-pink-50/50 rounded-xl p-3 border border-pink-100">
                                      {entry.letter}
                                    </p>
                                  </div>
                                )}
                                {entry.celebrationDetails && (
                                  <div>
                                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">Celebration</p>
                                    <p className="text-sm text-stone-700">{entry.celebrationDetails}</p>
                                  </div>
                                )}
                                {(entry.giftsGiven || entry.giftsReceived) && (
                                  <div className="grid grid-cols-2 gap-3">
                                    {entry.giftsGiven && (
                                      <div>
                                        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">Gifts Given 🎁</p>
                                        <p className="text-sm text-stone-700">{entry.giftsGiven}</p>
                                      </div>
                                    )}
                                    {entry.giftsReceived && (
                                      <div>
                                        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">Received 🎀</p>
                                        <p className="text-sm text-stone-700">{entry.giftsReceived}</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                                {entry.favoriteMoments && (
                                  <div>
                                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">Favourite Moments ✨</p>
                                    <p className="text-sm text-stone-700">{entry.favoriteMoments}</p>
                                  </div>
                                )}
                                <div className="flex gap-2 pt-1">
                                  <button
                                    onClick={() => { setEditingEntry(entry); setIsModalOpen(true); }}
                                    className="flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-800 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50"
                                  >
                                    <Edit2 className="w-3 h-3" /> Edit
                                  </button>
                                  <button
                                    onClick={() => deleteBirthdayEntry(entry.id)}
                                    className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700 px-3 py-1.5 rounded-lg border border-red-100 hover:bg-red-50"
                                  >
                                    <Trash2 className="w-3 h-3" /> Delete
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <BirthdayModal
            entry={editingEntry}
            defaultSubjectId={defaultSubjectId}
            onClose={() => { setIsModalOpen(false); setEditingEntry(null); }}
            onSave={handleSave}
            users={users}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BirthdayDiariesPage;

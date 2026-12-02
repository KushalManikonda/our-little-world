import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Plus, Lock, Eye, CheckSquare, Square, Trash2, Edit2, Sparkles } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { Surprise, SurpriseStatus, SurpriseTask } from '@/types';

const STATUS_CONFIG: Record<SurpriseStatus, { label: string; color: string; bg: string }> = {
  planning:    { label: 'Planning',     color: 'text-blue-700',   bg: 'bg-blue-100'   },
  in_progress: { label: 'In Progress',  color: 'text-amber-700',  bg: 'bg-amber-100'  },
  ready:       { label: 'Ready! 🎉',    color: 'text-green-700',  bg: 'bg-green-100'  },
  revealed:    { label: 'Revealed ✨',  color: 'text-purple-700', bg: 'bg-purple-100' },
};

interface SurpriseModalProps {
  surprise?: Surprise | null;
  onClose: () => void;
  onSave: (data: Partial<Surprise>) => void;
  partnerName: string;
  partnerId: string;
}

const SurpriseModal: React.FC<SurpriseModalProps> = ({ surprise, onClose, onSave, partnerName, partnerId }) => {
  const [title, setTitle] = useState(surprise?.title ?? '');
  const [description, setDescription] = useState(surprise?.description ?? '');
  const [targetDate, setTargetDate] = useState(surprise?.targetDate ?? '');
  const [budget, setBudget] = useState(surprise?.budget?.toString() ?? '');
  const [notes, setNotes] = useState(surprise?.notes ?? '');
  const [status, setStatus] = useState<SurpriseStatus>(surprise?.status ?? 'planning');
  const [tasks, setTasks] = useState<SurpriseTask[]>(surprise?.tasks ?? []);
  const [newTask, setNewTask] = useState('');

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((p) => [...p, { id: Date.now().toString(), text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const toggleTask = (id: string) =>
    setTasks((p) => p.map((t) => t.id === id ? { ...t, done: !t.done } : t));

  const removeTask = (id: string) =>
    setTasks((p) => p.filter((t) => t.id !== id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      targetDate: targetDate || undefined,
      budget: budget ? parseFloat(budget) : undefined,
      notes: notes.trim() || undefined,
      status,
      tasks,
      targetUserId: partnerId,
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
        <div className="p-6 border-b border-stone-100 bg-gradient-to-r from-purple-50 to-pink-50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Gift className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-stone-800">
                {surprise ? 'Edit Surprise' : 'New Secret Surprise'}
              </h2>
              <p className="text-xs text-stone-500">For {partnerName} 🤫</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Title *</label>
            <input
              required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Surprise dinner at their favourite place"
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Description</label>
            <textarea
              value={description} onChange={(e) => setDescription(e.target.value)}
              rows={3} placeholder="What are you planning?"
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Target Date</label>
              <input
                type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Budget (₹)</label>
              <input
                type="number" min="0" step="0.01" value={budget} onChange={(e) => setBudget(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(STATUS_CONFIG) as [SurpriseStatus, typeof STATUS_CONFIG[SurpriseStatus]][]).map(([key, cfg]) => (
                <button
                  key={key} type="button"
                  onClick={() => setStatus(key)}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    status === key
                      ? `${cfg.bg} ${cfg.color} border-current ring-2 ring-offset-1 ring-purple-300`
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tasks checklist */}
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-2 block">Planning Checklist</label>
            <div className="space-y-1.5 mb-2">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-2 group">
                  <button type="button" onClick={() => toggleTask(task.id)} className="shrink-0">
                    {task.done
                      ? <CheckSquare className="w-4 h-4 text-purple-500" />
                      : <Square className="w-4 h-4 text-stone-400" />
                    }
                  </button>
                  <span className={`flex-1 text-sm ${task.done ? 'line-through text-stone-400' : 'text-stone-700'}`}>{task.text}</span>
                  <button type="button" onClick={() => removeTask(task.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="w-3.5 h-3.5 text-stone-400 hover:text-red-500" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newTask} onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTask())}
                placeholder="Add a planning step..."
                className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              <button type="button" onClick={addTask} className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg text-sm font-medium transition-colors">
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-1 block">Secret Notes</label>
            <textarea
              value={notes} onChange={(e) => setNotes(e.target.value)}
              rows={2} placeholder="Private notes only you can see..."
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50">
              Cancel
            </button>
            <button type="submit" className="flex-1 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm font-semibold shadow-md transition-colors">
              {surprise ? 'Save Changes' : 'Create Surprise'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export const SecretSurprisesPage: React.FC = () => {
  const { surprises, addSurprise, updateSurprise, deleteSurprise, revealSurprise, currentUser, partnerUser } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSurprise, setEditingSurprise] = useState<Surprise | null>(null);
  const [revealConfirm, setRevealConfirm] = useState<string | null>(null);

  const handleSave = (data: Partial<Surprise>) => {
    if (editingSurprise) {
      updateSurprise(editingSurprise.id, data);
    } else {
      addSurprise({
        workspaceId: 'shared',
        createdBy: currentUser.id,
        targetUserId: partnerUser.id,
        title: data.title ?? 'Untitled',
        description: data.description,
        targetDate: data.targetDate,
        budget: data.budget,
        notes: data.notes,
        status: data.status ?? 'planning',
        tasks: data.tasks ?? [],
        currency: '₹',
        coverImageUrl: undefined,
      });
    }
    setEditingSurprise(null);
  };

  const toggleTask = (surpriseId: string, taskId: string) => {
    const s = surprises.find((x) => x.id === surpriseId);
    if (!s) return;
    updateSurprise(surpriseId, {
      tasks: s.tasks.map((t) => t.id === taskId ? { ...t, done: !t.done } : t),
    });
  };

  return (
    <div>
      {/* Privacy Banner */}
      <div className="mb-6 p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-start gap-3">
        <Lock className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-purple-800">These are YOUR private surprises</p>
          <p className="text-xs text-purple-600 mt-0.5">
            Invisible to <strong>{partnerUser.displayName}</strong> until you choose to reveal them.
            They are stored privately and cannot be seen by your partner.
          </p>
        </div>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 flex items-center gap-3">
            <Gift className="w-7 h-7 text-purple-500" />
            Secret Surprises
          </h1>
          <p className="text-stone-500 text-sm mt-1">Plan something magical for {partnerUser.displayName}</p>
        </div>
        <button
          onClick={() => { setEditingSurprise(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-purple-500 hover:bg-purple-600 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Surprise
        </button>
      </div>

      {/* Surprises Grid */}
      {surprises.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🎁</div>
          <h3 className="font-serif text-xl font-semibold text-stone-700 mb-2">No surprises yet</h3>
          <p className="text-stone-500 text-sm mb-6">Start planning something special for {partnerUser.displayName}!</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-semibold text-sm shadow-md transition-colors"
          >
            <Gift className="w-4 h-4" />
            Plan First Surprise
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AnimatePresence>
            {surprises.map((s) => {
              const cfg = STATUS_CONFIG[s.status];
              const doneCount = s.tasks.filter((t) => t.done).length;
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl shadow-sm border border-stone-100 p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                          {cfg.label}
                        </span>
                        {s.budget && (
                          <span className="text-[11px] text-stone-500 font-medium">₹{s.budget.toLocaleString()}</span>
                        )}
                      </div>
                      <h3 className="font-serif text-lg font-bold text-stone-800 truncate">{s.title}</h3>
                      {s.description && <p className="text-sm text-stone-500 mt-1 line-clamp-2">{s.description}</p>}
                    </div>
                    <div className="flex gap-1 ml-2 shrink-0">
                      <button onClick={() => { setEditingSurprise(s); setIsModalOpen(true); }} className="p-1.5 hover:bg-stone-100 rounded-lg transition-colors">
                        <Edit2 className="w-4 h-4 text-stone-400 hover:text-stone-600" />
                      </button>
                      <button onClick={() => deleteSurprise(s.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4 text-stone-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>

                  {s.targetDate && (
                    <p className="text-xs text-stone-500 mb-3">
                      🗓️ {new Date(s.targetDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}

                  {/* Tasks */}
                  {s.tasks.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Checklist</span>
                        <span className="text-xs text-stone-500">{doneCount}/{s.tasks.length}</span>
                      </div>
                      {/* Progress bar */}
                      <div className="h-1.5 bg-stone-100 rounded-full mb-2 overflow-hidden">
                        <div
                          className="h-full bg-purple-400 rounded-full transition-all"
                          style={{ width: `${s.tasks.length ? (doneCount / s.tasks.length) * 100 : 0}%` }}
                        />
                      </div>
                      <div className="space-y-1">
                        {s.tasks.map((task) => (
                          <button
                            key={task.id}
                            onClick={() => toggleTask(s.id, task.id)}
                            className="flex items-center gap-2 w-full text-left group"
                          >
                            {task.done
                              ? <CheckSquare className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                              : <Square className="w-3.5 h-3.5 text-stone-300 group-hover:text-purple-400 shrink-0 transition-colors" />
                            }
                            <span className={`text-xs ${task.done ? 'line-through text-stone-400' : 'text-stone-600'}`}>{task.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Reveal button */}
                  {s.status === 'ready' && !s.isRevealed && (
                    <div>
                      {revealConfirm === s.id ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => { revealSurprise(s.id); setRevealConfirm(null); }}
                            className="flex-1 py-2 bg-purple-500 hover:bg-purple-600 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> Yes, reveal!
                          </button>
                          <button onClick={() => setRevealConfirm(null)} className="flex-1 py-2 border border-stone-200 text-stone-600 text-xs font-medium rounded-lg hover:bg-stone-50">
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setRevealConfirm(s.id)}
                          className="w-full py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" /> Reveal to {partnerUser.displayName}
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <SurpriseModal
            surprise={editingSurprise}
            onClose={() => { setIsModalOpen(false); setEditingSurprise(null); }}
            onSave={handleSave}
            partnerName={partnerUser.displayName}
            partnerId={partnerUser.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SecretSurprisesPage;

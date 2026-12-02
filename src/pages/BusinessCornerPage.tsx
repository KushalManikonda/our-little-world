import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Plus,
  CheckSquare,
  Square,
  Trash2,
  Edit2,
  ExternalLink,
  Power,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { BusinessIdea, BusinessStatus, BusinessTask } from '@/types';
import { formatCurrency } from '@/utils';

const STATUS_BADGES: Record<BusinessStatus, { label: string; className: string }> = {
  idea: { label: 'Spark / Idea', className: 'bg-amber-100 text-amber-800' },
  researching: { label: 'Researching', className: 'bg-blue-100 text-blue-700' },
  planning: { label: 'Planning', className: 'bg-purple-100 text-purple-700' },
  launched: { label: 'Launched 🚀', className: 'bg-green-100 text-green-700' },
  paused: { label: 'Paused', className: 'bg-stone-100 text-stone-600' },
  abandoned: { label: 'Archived', className: 'bg-rose-100 text-rose-700' },
};

export const BusinessCornerPage: React.FC = () => {
  const {
    businessModuleActive,
    toggleBusinessModule,
    businessIdeas,
    addBusinessIdea,
    updateBusinessIdea,
    deleteBusinessIdea,
    currentUser,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<BusinessIdea | null>(null);

  // Form state
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');
  const [problemSolved, setProblemSolved] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [estimatedInvestment, setEstimatedInvestment] = useState('');
  const [estimatedRevenue, setEstimatedRevenue] = useState('');
  const [status, setStatus] = useState<BusinessStatus>('idea');
  const [researchLinksText, setResearchLinksText] = useState('');
  const [tasks, setTasks] = useState<BusinessTask[]>([]);
  const [newTask, setNewTask] = useState('');

  const openModal = (idea?: BusinessIdea) => {
    if (idea) {
      setEditingIdea(idea);
      setBusinessName(idea.businessName);
      setIndustry(idea.industry ?? '');
      setDescription(idea.description);
      setProblemSolved(idea.problemSolved ?? '');
      setTargetAudience(idea.targetAudience ?? '');
      setEstimatedInvestment(idea.estimatedInvestment?.toString() ?? '');
      setEstimatedRevenue(idea.estimatedRevenue?.toString() ?? '');
      setStatus(idea.status);
      setResearchLinksText(idea.researchLinks.join('\n'));
      setTasks(idea.tasks);
    } else {
      setEditingIdea(null);
      setBusinessName('');
      setIndustry('');
      setDescription('');
      setProblemSolved('');
      setTargetAudience('');
      setEstimatedInvestment('');
      setEstimatedRevenue('');
      setStatus('idea');
      setResearchLinksText('');
      setTasks([]);
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !description.trim()) return;

    const payload = {
      businessName: businessName.trim(),
      industry: industry.trim() || undefined,
      description: description.trim(),
      problemSolved: problemSolved.trim() || undefined,
      targetAudience: targetAudience.trim() || undefined,
      estimatedInvestment: estimatedInvestment ? Number(estimatedInvestment) : undefined,
      estimatedRevenue: estimatedRevenue ? Number(estimatedRevenue) : undefined,
      status,
      researchLinks: researchLinksText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      tasks,
      isActive: true,
    };

    if (editingIdea) {
      updateBusinessIdea(editingIdea.id, payload);
    } else {
      addBusinessIdea({
        ...payload,
        workspaceId: 'ws-default',
        createdBy: currentUser.id,
      });
    }
    setIsModalOpen(false);
  };

  const toggleIdeaTask = (ideaId: string, taskId: string) => {
    const idea = businessIdeas.find((i) => i.id === ideaId);
    if (!idea) return;
    updateBusinessIdea(ideaId, {
      tasks: idea.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    });
  };

  if (!businessModuleActive) {
    return (
      <div className="bg-white rounded-3xl border border-cream-300 p-12 text-center max-w-xl mx-auto my-8 space-y-4 shadow-2xs">
        <div className="w-14 h-14 rounded-2xl bg-sage-100 text-sage-600 flex items-center justify-center mx-auto">
          <Briefcase className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-stone-800">Our Business Corner is Currently Paused</h1>
        <p className="text-sm text-stone-500 leading-relaxed">
          All of your saved venture ideas, research links, and tasks remain safely preserved. Activate the module whenever you want to brainstorm together.
        </p>
        <button
          onClick={toggleBusinessModule}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-sage-500 hover:bg-sage-600 text-white rounded-xl text-sm font-semibold shadow-md transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          Activate Our Business Corner
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-800 flex items-center gap-3">
            <Briefcase className="w-7 h-7 text-sage-600" />
            Our Business Corner
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Shared entrepreneurial ideas, market research, financial estimates, and action plans
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleBusinessModule}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-cream-300 bg-white text-stone-600 hover:bg-cream-100"
            title="Hide from navigation without deleting any ideas"
          >
            <Power className="w-3.5 h-3.5 text-stone-400" />
            Hide Module
          </button>
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2.5 bg-sage-500 hover:bg-sage-600 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Idea
          </button>
        </div>
      </div>

      {/* Ideas Grid */}
      {businessIdeas.length === 0 ? (
        <div className="bg-white rounded-3xl border border-cream-300 p-14 text-center">
          <div className="text-5xl mb-3">💡</div>
          <h3 className="font-serif text-xl font-semibold text-stone-700 mb-2">No venture ideas yet</h3>
          <p className="text-sm text-stone-500 mb-6">
            Capture your next side project, boutique brand, or shared business dream together.
          </p>
          <button
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sage-500 hover:bg-sage-600 text-white rounded-xl font-semibold text-sm shadow-md"
          >
            <Plus className="w-4 h-4" /> Add First Idea
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {businessIdeas.map((idea) => {
            const badge = STATUS_BADGES[idea.status];
            return (
              <div key={idea.id} className="bg-white rounded-2xl border border-cream-300 p-5 shadow-2xs space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${badge.className}`}>
                        {badge.label}
                      </span>
                      {idea.industry && (
                        <span className="text-[11px] font-medium text-stone-500">{idea.industry}</span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-stone-800">{idea.businessName}</h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button onClick={() => openModal(idea)} className="p-1.5 hover:bg-cream-100 rounded-lg text-stone-400 hover:text-stone-700">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteBusinessIdea(idea.id)} className="p-1.5 hover:bg-rose-50 rounded-lg text-stone-400 hover:text-rose-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-stone-600 leading-relaxed">{idea.description}</p>

                {(idea.problemSolved || idea.targetAudience) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-cream-50 p-3 rounded-xl border border-cream-200 text-xs">
                    {idea.problemSolved && (
                      <div>
                        <span className="font-semibold text-stone-500 block">Problem Solved</span>
                        <span className="text-stone-700">{idea.problemSolved}</span>
                      </div>
                    )}
                    {idea.targetAudience && (
                      <div>
                        <span className="font-semibold text-stone-500 block">Target Audience</span>
                        <span className="text-stone-700">{idea.targetAudience}</span>
                      </div>
                    )}
                  </div>
                )}

                {(idea.estimatedInvestment || idea.estimatedRevenue) && (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-sage-50/70 border border-sage-200/70">
                      <span className="text-[10px] uppercase font-semibold text-stone-500 block">Est. Investment</span>
                      <span className="font-bold text-stone-800">
                        {idea.estimatedInvestment ? formatCurrency(idea.estimatedInvestment) : '—'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sage-50/70 border border-sage-200/70">
                      <span className="text-[10px] uppercase font-semibold text-stone-500 block">Est. Revenue</span>
                      <span className="font-bold text-sage-700">
                        {idea.estimatedRevenue ? formatCurrency(idea.estimatedRevenue) : '—'}
                      </span>
                    </div>
                  </div>
                )}

                {idea.tasks.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">Action Items</span>
                    {idea.tasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleIdeaTask(idea.id, t.id)}
                        className="flex items-center gap-2 w-full text-left text-xs"
                      >
                        {t.done ? (
                          <CheckSquare className="w-4 h-4 text-sage-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-stone-300 shrink-0" />
                        )}
                        <span className={t.done ? 'line-through text-stone-400' : 'text-stone-700'}>{t.text}</span>
                      </button>
                    ))}
                  </div>
                )}

                {idea.researchLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-cream-200">
                    {idea.researchLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sage-600 hover:text-sage-800 bg-sage-50 px-2.5 py-1 rounded-lg"
                      >
                        <ExternalLink className="w-3 h-3" /> Research #{idx + 1}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4"
            >
              <h2 className="font-serif text-xl font-bold text-stone-800">
                {editingIdea ? 'Edit Business Idea' : 'New Business Idea'}
              </h2>
              <form onSubmit={handleSave} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Business Name *</label>
                    <input
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Industry</label>
                    <input
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. Cafe, SaaS, Crafts"
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-600 mb-1 block">Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Problem Solved</label>
                    <input
                      value={problemSolved}
                      onChange={(e) => setProblemSolved(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Target Audience</label>
                    <input
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Est. Invest (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={estimatedInvestment}
                      onChange={(e) => setEstimatedInvestment(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Est. Rev (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={estimatedRevenue}
                      onChange={(e) => setEstimatedRevenue(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-stone-600 mb-1 block">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as BusinessStatus)}
                      className="w-full px-2.5 py-2 border border-stone-200 rounded-xl text-sm"
                    >
                      {Object.entries(STATUS_BADGES).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-600 mb-1 block">Research Links (one URL per line)</label>
                  <textarea
                    rows={2}
                    value={researchLinksText}
                    onChange={(e) => setResearchLinksText(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-600 mb-1 block">Tasks</label>
                  <div className="space-y-1.5 mb-2">
                    {tasks.map((t) => (
                      <div key={t.id} className="flex items-center justify-between text-xs bg-stone-50 px-2.5 py-1.5 rounded-lg">
                        <span>{t.text}</span>
                        <button
                          type="button"
                          onClick={() => setTasks((p) => p.filter((x) => x.id !== t.id))}
                          className="text-stone-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (newTask.trim()) {
                            setTasks((p) => [...p, { id: Date.now().toString(), text: newTask.trim(), done: false }]);
                            setNewTask('');
                          }
                        }
                      }}
                      placeholder="Add task..."
                      className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newTask.trim()) {
                          setTasks((p) => [...p, { id: Date.now().toString(), text: newTask.trim(), done: false }]);
                          setNewTask('');
                        }
                      }}
                      className="px-3 py-1.5 bg-sage-100 text-sage-700 rounded-lg text-xs font-semibold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2.5 border border-stone-200 rounded-xl text-sm font-medium text-stone-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-sage-500 hover:bg-sage-600 text-white rounded-xl text-sm font-semibold shadow-md"
                  >
                    Save Idea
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

export default BusinessCornerPage;

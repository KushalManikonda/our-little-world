import React, { useState } from 'react';
import {
  Dumbbell,
  Utensils,
  CheckCircle2,
  Target,
  Sparkles,
  Lock,
  Share2,
  Plus,
  Flame,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { GlowUpProfile, WorkoutEntry, FoodLog, HabitEntry, PersonalGoal } from '@/types';

const emptyProfile = (userId: string): GlowUpProfile => ({
  userId,
  workouts: [],
  foodLogs: [],
  habits: [],
  goals: [],
  progressNotes: [],
  sharedWithPartner: false,
});

export const GlowUpPage: React.FC = () => {
  const { glowUpProfiles, updateGlowUp, currentUser, partnerUser } = useApp();
  const [activeTab, setActiveTab] = useState<'workouts' | 'food' | 'habits' | 'goals' | 'progress'>('workouts');
  const [viewingPartner, setViewingPartner] = useState(false);

  const myProfile = glowUpProfiles[currentUser.id] ?? emptyProfile(currentUser.id);
  const partnerProfile = glowUpProfiles[partnerUser.id] ?? emptyProfile(partnerUser.id);
  const canViewPartner = partnerProfile.sharedWithPartner;

  const displayedProfile = viewingPartner && canViewPartner ? partnerProfile : myProfile;
  const isReadOnly = viewingPartner && canViewPartner;

  // Forms state
  const [workoutType, setWorkoutType] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [workoutNotes, setWorkoutNotes] = useState('');

  const [mealType, setMealType] = useState<FoodLog['mealType']>('breakfast');
  const [foodDesc, setFoodDesc] = useState('');
  const [calories, setCalories] = useState('');

  const [habitName, setHabitName] = useState('');
  const [habitFreq, setHabitFreq] = useState<'daily' | 'weekly'>('daily');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalUnit, setGoalUnit] = useState('');

  const [progressNote, setProgressNote] = useState('');

  const todayISO = new Date().toISOString().split('T')[0];

  const handleToggleShare = () => {
    updateGlowUp(currentUser.id, {
      ...myProfile,
      sharedWithPartner: !myProfile.sharedWithPartner,
    });
  };

  const handleAddWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutType.trim()) return;
    const entry: WorkoutEntry = {
      id: 'wk-' + Date.now(),
      userId: currentUser.id,
      date: todayISO,
      workoutType: workoutType.trim(),
      exercises: exerciseName.trim() ? [{ name: exerciseName.trim() }] : [],
      notes: workoutNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    updateGlowUp(currentUser.id, { ...myProfile, workouts: [entry, ...myProfile.workouts] });
    setWorkoutType('');
    setExerciseName('');
    setWorkoutNotes('');
  };

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodDesc.trim()) return;
    const entry: FoodLog = {
      id: 'fd-' + Date.now(),
      userId: currentUser.id,
      date: todayISO,
      mealType,
      description: foodDesc.trim(),
      calories: calories ? Number(calories) : undefined,
      createdAt: new Date().toISOString(),
    };
    updateGlowUp(currentUser.id, { ...myProfile, foodLogs: [entry, ...myProfile.foodLogs] });
    setFoodDesc('');
    setCalories('');
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    const entry: HabitEntry = {
      id: 'hb-' + Date.now(),
      userId: currentUser.id,
      habitName: habitName.trim(),
      frequency: habitFreq,
      targetCount: habitFreq === 'daily' ? 7 : 1,
      completionLog: [],
      streak: 0,
      createdAt: new Date().toISOString(),
    };
    updateGlowUp(currentUser.id, { ...myProfile, habits: [entry, ...myProfile.habits] });
    setHabitName('');
  };

  const handleToggleHabitToday = (habitId: string) => {
    if (isReadOnly) return;
    const updated = myProfile.habits.map((h) => {
      if (h.id !== habitId) return h;
      const doneToday = h.completionLog.some((l) => l.date === todayISO && l.done);
      const nextLog = doneToday
        ? h.completionLog.filter((l) => l.date !== todayISO)
        : [...h.completionLog, { date: todayISO, done: true }];
      return {
        ...h,
        completionLog: nextLog,
        streak: doneToday ? Math.max(0, h.streak - 1) : h.streak + 1,
      };
    });
    updateGlowUp(currentUser.id, { ...myProfile, habits: updated });
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const goal: PersonalGoal = {
      id: 'gl-' + Date.now(),
      userId: currentUser.id,
      title: goalTitle.trim(),
      currentValue: goalCurrent ? Number(goalCurrent) : 0,
      targetValue: goalTarget ? Number(goalTarget) : 100,
      unit: goalUnit.trim() || '%',
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    updateGlowUp(currentUser.id, { ...myProfile, goals: [goal, ...myProfile.goals] });
    setGoalTitle('');
    setGoalCurrent('');
    setGoalTarget('');
    setGoalUnit('');
  };

  const handleBumpGoal = (goalId: string, delta: number) => {
    if (isReadOnly) return;
    const updated = myProfile.goals.map((g) => {
      if (g.id !== goalId) return g;
      const nextVal = Math.max(0, (g.currentValue ?? 0) + delta);
      const isCompleted = g.targetValue ? nextVal >= g.targetValue : false;
      return { ...g, currentValue: nextVal, isCompleted, updatedAt: new Date().toISOString() };
    });
    updateGlowUp(currentUser.id, { ...myProfile, goals: updated });
  };

  const handleAddProgressNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressNote.trim()) return;
    const entry = {
      id: 'pg-' + Date.now(),
      date: todayISO,
      content: progressNote.trim(),
    };
    updateGlowUp(currentUser.id, { ...myProfile, progressNotes: [entry, ...myProfile.progressNotes] });
    setProgressNote('');
  };

  return (
    <div className="space-y-6">
      {/* Privacy & Sharing Banner */}
      <div className="p-4 rounded-2xl bg-sage-50 border border-sage-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-sage-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-stone-800">
              {viewingPartner ? `${partnerUser.displayName}'s Shared Glow-Up` : 'Your Private Wellness Space'}
            </p>
            <p className="text-xs text-stone-600 mt-0.5">
              {myProfile.sharedWithPartner
                ? `${partnerUser.displayName} can view your Glow-Up progress.`
                : `Your workouts, meals, and goals are private to you (${currentUser.displayName}).`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canViewPartner && (
            <button
              type="button"
              onClick={() => setViewingPartner((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-sage-300 text-sage-700 hover:bg-sage-100 transition-colors"
            >
              {viewingPartner ? `Back to Mine` : `View ${partnerUser.displayName}'s`}
            </button>
          )}
          {!viewingPartner && (
            <button
              type="button"
              onClick={handleToggleShare}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                myProfile.sharedWithPartner
                  ? 'bg-sage-500 border-sage-600 text-white'
                  : 'bg-white border-cream-300 text-stone-600 hover:bg-cream-100'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              {myProfile.sharedWithPartner ? 'Shared with Partner' : 'Share with Partner'}
            </button>
          )}
        </div>
      </div>

      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-stone-800 flex items-center gap-3">
          <Dumbbell className="w-7 h-7 text-sage-600" />
          Our Glow-Up Journey
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          Personal workouts, mindful nutrition, daily habits, and wellness milestones
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'workouts', label: 'Workouts', icon: Dumbbell },
          { id: 'food', label: 'Food Log', icon: Utensils },
          { id: 'habits', label: 'Habits', icon: CheckCircle2 },
          { id: 'goals', label: 'Goals', icon: Target },
          { id: 'progress', label: 'Progress', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                activeTab === tab.id
                  ? 'bg-sage-500 border-sage-600 text-white shadow-sm'
                  : 'bg-white border-cream-300 text-stone-600 hover:bg-cream-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* WORKOUTS TAB */}
      {activeTab === 'workouts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {!isReadOnly && (
            <form onSubmit={handleAddWorkout} className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3 h-fit">
              <h3 className="font-serif font-bold text-stone-800">Log a Workout</h3>
              <input
                required
                value={workoutType}
                onChange={(e) => setWorkoutType(e.target.value)}
                placeholder="Workout type (e.g. Pilates, 5K Run, Push Day)"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              />
              <input
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                placeholder="Key exercise or duration (e.g. 45 mins)"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              />
              <textarea
                rows={2}
                value={workoutNotes}
                onChange={(e) => setWorkoutNotes(e.target.value)}
                placeholder="How did it feel?"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl resize-none"
              />
              <button type="submit" className="w-full py-2.5 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Log Workout
              </button>
            </form>
          )}
          <div className={`${isReadOnly ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-3`}>
            {displayedProfile.workouts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-10 text-center text-xs text-stone-500">
                No workouts logged yet. Start your streak today!
              </div>
            ) : (
              displayedProfile.workouts.map((w) => (
                <div key={w.id} className="bg-white rounded-2xl border border-cream-300 p-4 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-sage-600">{w.date}</span>
                    <h4 className="font-serif font-bold text-stone-800 mt-0.5">{w.workoutType}</h4>
                    {w.exercises.length > 0 && (
                      <p className="text-xs text-stone-600 mt-1">{w.exercises.map((e) => e.name).join(', ')}</p>
                    )}
                    {w.notes && <p className="text-xs text-stone-500 italic mt-1">"{w.notes}"</p>}
                  </div>
                  {!isReadOnly && (
                    <button
                      onClick={() => updateGlowUp(currentUser.id, { ...myProfile, workouts: myProfile.workouts.filter((x) => x.id !== w.id) })}
                      className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* FOOD LOG TAB */}
      {activeTab === 'food' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {!isReadOnly && (
            <form onSubmit={handleAddFood} className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3 h-fit">
              <h3 className="font-serif font-bold text-stone-800">Log a Meal</h3>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as FoodLog['mealType'])}
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
              <input
                required
                value={foodDesc}
                onChange={(e) => setFoodDesc(e.target.value)}
                placeholder="What did you eat? e.g. Berry smoothie bowl"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              />
              <input
                type="number"
                min="0"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="Calories (optional)"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              />
              <button type="submit" className="w-full py-2.5 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Log Meal
              </button>
            </form>
          )}
          <div className={`${isReadOnly ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-3`}>
            {displayedProfile.foodLogs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-10 text-center text-xs text-stone-500">
                No meals logged yet.
              </div>
            ) : (
              displayedProfile.foodLogs.map((f) => (
                <div key={f.id} className="bg-white rounded-2xl border border-cream-300 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-cream-200 text-stone-700">{f.mealType}</span>
                      <span className="text-[11px] text-stone-400">{f.date}</span>
                    </div>
                    <p className="text-sm font-medium text-stone-800 mt-1">{f.description}</p>
                    {f.calories && <p className="text-xs text-stone-500 mt-0.5">{f.calories} kcal</p>}
                  </div>
                  {!isReadOnly && (
                    <button
                      onClick={() => updateGlowUp(currentUser.id, { ...myProfile, foodLogs: myProfile.foodLogs.filter((x) => x.id !== f.id) })}
                      className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* HABITS TAB */}
      {activeTab === 'habits' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {!isReadOnly && (
            <form onSubmit={handleAddHabit} className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3 h-fit">
              <h3 className="font-serif font-bold text-stone-800">Add a Habit</h3>
              <input
                required
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="e.g. Drink 2L Water, 10k Steps, Skincare"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              />
              <select
                value={habitFreq}
                onChange={(e) => setHabitFreq(e.target.value as 'daily' | 'weekly')}
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
              <button type="submit" className="w-full py-2.5 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Add Habit
              </button>
            </form>
          )}
          <div className={`${isReadOnly ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-3`}>
            {displayedProfile.habits.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-10 text-center text-xs text-stone-500">
                No habits tracked yet.
              </div>
            ) : (
              displayedProfile.habits.map((h) => {
                const doneToday = h.completionLog.some((l) => l.date === todayISO && l.done);
                return (
                  <div key={h.id} className="bg-white rounded-2xl border border-cream-300 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={isReadOnly}
                        onClick={() => handleToggleHabitToday(h.id)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-colors ${
                          doneToday ? 'bg-sage-500 border-sage-600 text-white' : 'bg-cream-50 border-cream-300 text-stone-400'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <div>
                        <p className="text-sm font-semibold text-stone-800">{h.habitName}</p>
                        <p className="text-[11px] text-stone-500 capitalize">{h.frequency} habit</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                        <Flame className="w-3.5 h-3.5" /> {h.streak}
                      </span>
                      {!isReadOnly && (
                        <button
                          onClick={() => updateGlowUp(currentUser.id, { ...myProfile, habits: myProfile.habits.filter((x) => x.id !== h.id) })}
                          className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* GOALS TAB */}
      {activeTab === 'goals' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {!isReadOnly && (
            <form onSubmit={handleAddGoal} className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3 h-fit">
              <h3 className="font-serif font-bold text-stone-800">Set a Personal Goal</h3>
              <input
                required
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Goal title (e.g. Run 50km this month)"
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={goalCurrent}
                  onChange={(e) => setGoalCurrent(e.target.value)}
                  placeholder="Current"
                  className="px-2.5 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
                />
                <input
                  type="number"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  placeholder="Target"
                  className="px-2.5 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
                />
                <input
                  value={goalUnit}
                  onChange={(e) => setGoalUnit(e.target.value)}
                  placeholder="Unit (km)"
                  className="px-2.5 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Add Goal
              </button>
            </form>
          )}
          <div className={`${isReadOnly ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-3`}>
            {displayedProfile.goals.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-10 text-center text-xs text-stone-500">
                No personal goals yet.
              </div>
            ) : (
              displayedProfile.goals.map((g) => {
                const target = g.targetValue || 100;
                const current = g.currentValue || 0;
                const pct = Math.min(100, Math.round((current / target) * 100));
                return (
                  <div key={g.id} className="bg-white rounded-2xl border border-cream-300 p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-serif font-bold text-stone-800">{g.title}</h4>
                        <p className="text-xs text-stone-500">
                          {current} / {target} {g.unit} ({pct}%)
                        </p>
                      </div>
                      {!isReadOnly && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleBumpGoal(g.id, 1)}
                            className="px-2.5 py-1 bg-sage-100 hover:bg-sage-200 text-sage-700 text-xs font-semibold rounded-lg"
                          >
                            +1
                          </button>
                          <button
                            onClick={() => updateGlowUp(currentUser.id, { ...myProfile, goals: myProfile.goals.filter((x) => x.id !== g.id) })}
                            className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="h-2 bg-cream-200 rounded-full overflow-hidden">
                      <div className="h-full bg-sage-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* PROGRESS NOTES TAB */}
      {activeTab === 'progress' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {!isReadOnly && (
            <form onSubmit={handleAddProgressNote} className="bg-white rounded-2xl border border-cream-300 p-5 space-y-3 h-fit">
              <h3 className="font-serif font-bold text-stone-800">Add Progress Reflection</h3>
              <textarea
                required
                rows={4}
                value={progressNote}
                onChange={(e) => setProgressNote(e.target.value)}
                placeholder="Energy levels, wins this week, reflections..."
                className="w-full px-3 py-2 text-xs bg-cream-50 border border-cream-300 rounded-xl resize-none"
              />
              <button type="submit" className="w-full py-2.5 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Save Reflection
              </button>
            </form>
          )}
          <div className={`${isReadOnly ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-3`}>
            {displayedProfile.progressNotes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-cream-300 p-10 text-center text-xs text-stone-500">
                No progress reflections recorded yet.
              </div>
            ) : (
              displayedProfile.progressNotes.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-cream-300 p-4">
                  <span className="text-[10px] font-semibold text-sage-600 uppercase">{p.date}</span>
                  <p className="text-sm text-stone-700 mt-1 whitespace-pre-wrap">{p.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GlowUpPage;

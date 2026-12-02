import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Heart,
  Sparkles,
  Calendar as CalendarIcon,
  Wallet,
  Camera,
  Activity,
  Plus,
  Users,
  Compass,
  Gift,
  Cake,
  MessageCircleHeart,
  StickyNote,
  Dumbbell,
  Map,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Settings,
  Download,
  X,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

interface LayoutProps {
  children: React.ReactNode;
  onOpenAddItemModal: () => void;
  onOpenAddMemoryModal: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  onOpenAddItemModal,
  onOpenAddMemoryModal,
}) => {
  const { currentUser, partnerUser, switchUser, isDemoMode, businessModuleActive, exportWorkspaceBackup } = useApp();
  const [specialOpen, setSpecialOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const mainNavItems = [
    { label: 'Home', path: '/', icon: Heart },
    { label: 'Wishlist', path: '/wishlist', icon: Sparkles },
    { label: 'Calendar', path: '/calendar', icon: CalendarIcon },
    { label: 'Budget', path: '/budget', icon: Wallet },
    { label: 'Memories', path: '/memories', icon: Camera },
    { label: 'Activity', path: '/activity', icon: Activity },
  ];

  const specialNavItems = [
    { label: 'Secret Surprises', path: '/surprises', icon: Gift },
    { label: 'Behind the Surprise', path: '/surprises/journal', icon: Compass },
    { label: 'Birthday Diaries', path: '/birthdays', icon: Cake },
    { label: 'Love Notes', path: '/notes', icon: MessageCircleHeart },
    { label: 'Notes Board', path: '/board', icon: StickyNote },
    { label: 'Glow-Up Journey', path: '/glow-up', icon: Dumbbell },
    { label: 'World Map', path: '/map', icon: Map },
    ...(businessModuleActive ? [{ label: 'Business Corner', path: '/business', icon: Briefcase }] : []),
  ];

  const mobileNavItems = mainNavItems.slice(0, 4);

  const handleDownloadBackup = () => {
    const json = exportWorkspaceBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `our-little-world-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FFF9F0] text-charcoal">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 border-r border-[#F0E4D8] bg-[#FFF3E8]/90 backdrop-blur-md sticky top-0 h-screen p-5 justify-between select-none z-30">
        <div className="overflow-y-auto pr-1 space-y-5">
          {/* Brand header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blush-100 to-peach-100 border border-white flex items-center justify-center text-plum-700 shadow-sm">
              <Heart className="w-5 h-5 fill-coral-300 text-plum-700" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-lg text-plum-700 tracking-tight leading-tight">
                Our Little World
              </h1>
              <p className="text-[11px] text-stone-500 font-medium">Cozy scrapbook for two</p>
            </div>
          </div>

          {/* Primary Navigation Links */}
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-blush-100 to-peach-100 text-plum-700 shadow-xs'
                        : 'text-stone-600 hover:text-plum-700 hover:bg-white/70'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* Special Features Section */}
            <div className="pt-3 mt-3 border-t border-[#EFE2D4]">
              <button
                type="button"
                onClick={() => setSpecialOpen(!specialOpen)}
                className="w-full flex items-center justify-between px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400 hover:text-plum-700 transition-colors"
              >
                <span>Our Special Spaces</span>
                {specialOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {specialOpen && (
                <div className="space-y-1 mt-1">
                  {specialNavItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/surprises'}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all duration-150 ${
                            isActive
                              ? 'bg-lilac-100 text-plum-700 shadow-xs'
                              : 'text-stone-600 hover:text-plum-700 hover:bg-white/70'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Desktop Dual Creation Actions */}
        <div className="pt-3 border-t border-[#EFE2D4] space-y-2">
          {isDemoMode && (
            <div className="p-2.5 rounded-2xl bg-butter-50 border border-butter-100 text-[11px] text-amber-900">
              <span className="font-semibold block">Offline / Demo Mode</span>
              Saved locally in your browser.
            </div>
          )}

          <button
            onClick={onOpenAddItemModal}
            className="w-full py-2.5 px-4 bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add to Wishlist</span>
          </button>

          <button
            onClick={onOpenAddMemoryModal}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-blush-100 to-peach-100 hover:from-blush-200 hover:to-peach-200 text-plum-700 font-semibold text-xs rounded-2xl border border-white shadow-xs flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          >
            <Camera className="w-4 h-4" />
            <span>Add Memory</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 pb-24 md:pb-8">
        {/* Desktop Top Welcoming Header */}
        <header className="hidden md:flex sticky top-0 z-20 bg-[#FFF9F0]/90 backdrop-blur-md border-b border-[#F0E4D8] px-8 py-3.5 items-center justify-between gap-4">
          <div>
            <h2 className="font-serif font-bold text-xl text-plum-700 tracking-tight">
              Welcome to Our Little World
            </h2>
            <p className="text-xs text-stone-500">
              A little space for everything we dream of together
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Dual Partner Avatars + Switcher */}
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-[#EFE2D4] shadow-2xs">
              <div className="flex -space-x-2">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-blush-100 transition-transform hover:scale-110"
                  title={`${currentUser.displayName} (Active)`}
                />
                <img
                  src={partnerUser.avatarUrl}
                  alt={partnerUser.displayName}
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-mint-100 opacity-85 transition-transform hover:scale-110"
                  title={partnerUser.displayName}
                />
              </div>
              <button
                onClick={() => switchUser(partnerUser.id)}
                className="text-xs font-semibold text-plum-700 hover:text-coral-400 flex items-center gap-1 pl-1 transition-colors"
                title="Switch user perspective"
              >
                <Users className="w-3.5 h-3.5" />
                <span>{currentUser.displayName}</span>
              </button>
            </div>

            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-full bg-white border border-[#EFE2D4] text-stone-600 hover:text-plum-700 hover:bg-peach-50 transition-colors shadow-2xs"
              title="Settings & Workspace Backup"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Top Header */}
        <header className="md:hidden sticky top-0 z-30 bg-[#FFF9F0]/95 backdrop-blur-md border-b border-[#F0E4D8] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-blush-100 to-peach-100 border border-white flex items-center justify-center text-plum-700">
              <Heart className="w-4 h-4 fill-coral-300 text-plum-700" />
            </div>
            <span className="font-serif font-bold text-base text-plum-700">Our Little World</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => switchUser(partnerUser.id)}
              className="flex items-center gap-1.5 bg-white py-1 px-2.5 rounded-full text-xs font-semibold text-plum-700 border border-[#EFE2D4]"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                className="w-5 h-5 rounded-full object-cover border border-blush-200"
              />
              <span>{currentUser.displayName}</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-1.5 rounded-full bg-white border border-[#EFE2D4] text-stone-600"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Outlet */}
        <div className="flex-1 px-4 sm:px-6 md:px-8 py-6 max-w-[1440px] mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Mobile Dual Floating Action Buttons */}
      <div className="md:hidden fixed right-4 bottom-20 z-40 flex flex-col gap-2.5 items-end">
        <button
          onClick={onOpenAddMemoryModal}
          className="px-3.5 py-2.5 rounded-full bg-blush-100 text-plum-700 border border-white font-semibold text-xs flex items-center gap-1.5 shadow-lg active:scale-95 transition-transform"
          aria-label="Add Memory"
        >
          <Camera className="w-4 h-4" />
          <span>Memory</span>
        </button>
        <button
          onClick={onOpenAddItemModal}
          className="w-13 h-13 p-3.5 rounded-full bg-plum-700 text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform"
          aria-label="Add to Wishlist"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>

      {/* Mobile More Spaces Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative bg-[#FFF9F0] rounded-t-3xl border-t border-[#F0E4D8] p-5 pb-24 max-h-[75vh] overflow-y-auto shadow-2xl">
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4" />
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-3 px-1">All Spaces</p>
            <div className="grid grid-cols-2 gap-2">
              {[...mainNavItems.slice(4), ...specialNavItems].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/surprises'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold border transition-colors ${
                        isActive
                          ? 'bg-blush-100 border-blush-200 text-plum-700'
                          : 'bg-white border-[#EFE2D4] text-stone-700 hover:bg-peach-50'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFF9F0]/95 backdrop-blur-lg border-t border-[#F0E4D8] px-2 py-2 flex items-center justify-around safe-bottom">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-plum-700' : 'text-stone-500 hover:text-plum-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5] text-plum-700' : 'text-stone-400'}`} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v: boolean) => !v)}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${
            mobileMenuOpen ? 'text-plum-700' : 'text-stone-500 hover:text-plum-700'
          }`}
        >
          <Compass className={`w-5 h-5 mb-0.5 ${mobileMenuOpen ? 'stroke-[2.5] text-plum-700' : 'text-stone-400'}`} />
          <span>Spaces</span>
        </button>
      </nav>

      {/* Settings & Backup Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-[#FFF9F0] border border-[#EFE2D4] rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-xl text-plum-700">Workspace Settings</h3>
              <button onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-full hover:bg-peach-100/60">
                <X className="w-4 h-4 text-stone-500" />
              </button>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#EFE2D4] space-y-2 text-xs text-stone-600">
              <p className="font-semibold text-charcoal">Active Partner View</p>
              <p>Currently viewing as <strong>{currentUser.displayName}</strong>.</p>
              <button
                onClick={() => {
                  switchUser(partnerUser.id);
                  setSettingsOpen(false);
                }}
                className="mt-1 px-3 py-1.5 bg-lilac-100 text-plum-700 rounded-xl font-semibold"
              >
                Switch to {partnerUser.displayName}
              </button>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#EFE2D4] space-y-2 text-xs text-stone-600">
              <p className="font-semibold text-charcoal">Data Export & Backup</p>
              <p>Download a JSON backup of your shared wishlist, memories, expenses, calendar, and notes.</p>
              <button
                onClick={handleDownloadBackup}
                className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-2 bg-mint-100 hover:bg-mint-200 text-plum-700 rounded-xl font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Export Workspace JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

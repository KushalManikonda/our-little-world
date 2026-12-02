import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from '@/contexts/AppContext';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/pages/HomePage';
import { WishlistPage } from '@/pages/WishlistPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { BudgetPage } from '@/pages/BudgetPage';
import { MemoriesPage } from '@/pages/MemoriesPage';
import { ActivityPage } from '@/pages/ActivityPage';
import { CorkboardPage } from '@/pages/CorkboardPage';
import { SecretSurprisesPage } from '@/pages/SecretSurprisesPage';
import { BehindTheSurprisePage } from '@/pages/BehindTheSurprisePage';
import { BirthdayDiariesPage } from '@/pages/BirthdayDiariesPage';
import { LoveNotesPage } from '@/pages/LoveNotesPage';
import { GlowUpPage } from '@/pages/GlowUpPage';
import { BusinessCornerPage } from '@/pages/BusinessCornerPage';
import { WorldMapPage } from '@/pages/WorldMapPage';
import { AddItemModal } from '@/components/wishlist/AddItemModal';
import { AddMemoryModal } from '@/components/memories/AddMemoryModal';
import { ItemDetailModal } from '@/components/wishlist/ItemDetailModal';
import { MediaUploadModal } from '@/components/memories/MediaUploadModal';
import { WishlistItem } from '@/types';

export const App: React.FC = () => {
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<WishlistItem | null>(null);
  const [selectedItemForMedia, setSelectedItemForMedia] = useState<WishlistItem | null>(null);
  const [mediaUploadType, setMediaUploadType] = useState<'reference' | 'memory'>('memory');

  const handleOpenDetails = (item: WishlistItem) => {
    setSelectedItemForDetail(item);
  };

  const handleOpenMediaModal = (item: WishlistItem, type: 'reference' | 'memory' = 'memory') => {
    setSelectedItemForMedia(item);
    setMediaUploadType(type);
  };

  return (
    <AppProvider>
      <BrowserRouter>
        <Layout
          onOpenAddItemModal={() => setIsAddItemOpen(true)}
          onOpenAddMemoryModal={() => setIsAddMemoryOpen(true)}
        >
          <Routes>
            <Route 
              path="/" 
              element={
                <HomePage 
                  onOpenAddItemModal={() => setIsAddItemOpen(true)}
                  onOpenAddMemoryModal={() => setIsAddMemoryOpen(true)}
                  onOpenDetails={handleOpenDetails}
                  onOpenMediaModal={handleOpenMediaModal}
                />
              } 
            />
            <Route 
              path="/wishlist" 
              element={
                <WishlistPage 
                  onOpenAddItemModal={() => setIsAddItemOpen(true)}
                  onOpenDetails={handleOpenDetails}
                  onOpenMediaModal={handleOpenMediaModal}
                />
              } 
            />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/budget" element={<BudgetPage />} />
            <Route 
              path="/memories" 
              element={
                <MemoriesPage 
                  onOpenDetails={handleOpenDetails}
                  onOpenAddMemoryModal={() => setIsAddMemoryOpen(true)}
                />
              } 
            />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/surprises" element={<SecretSurprisesPage />} />
            <Route path="/surprises/journal" element={<BehindTheSurprisePage />} />
            <Route path="/birthdays" element={<BirthdayDiariesPage />} />
            <Route path="/notes" element={<LoveNotesPage />} />
            <Route path="/board" element={<CorkboardPage />} />
            <Route path="/glow-up" element={<GlowUpPage />} />
            <Route path="/business" element={<BusinessCornerPage />} />
            <Route path="/map" element={<WorldMapPage onOpenDetails={handleOpenDetails} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>

        {/* Global Modals */}
        <AddItemModal 
          isOpen={isAddItemOpen} 
          onClose={() => setIsAddItemOpen(false)} 
        />

        <AddMemoryModal
          isOpen={isAddMemoryOpen}
          onClose={() => setIsAddMemoryOpen(false)}
        />

        <ItemDetailModal
          item={selectedItemForDetail}
          isOpen={Boolean(selectedItemForDetail)}
          onClose={() => setSelectedItemForDetail(null)}
          onOpenMediaUpload={(item, type) => handleOpenMediaModal(item, type)}
        />

        <MediaUploadModal
          item={selectedItemForMedia}
          defaultType={mediaUploadType}
          isOpen={Boolean(selectedItemForMedia)}
          onClose={() => setSelectedItemForMedia(null)}
        />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;

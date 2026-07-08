import React, { useState, useEffect, useMemo } from 'react';
import HomeScreen from './screens/HomeScreen';
import ScreenerScreen from './screens/ScreenerScreen';
import CompletionScreen from './screens/CompletionScreen';
import { StudyRepository } from './repository/StudyRepository';

// Create a single stable repository instance
const studyRepo = new StudyRepository();

export default function App() {
  const [activeScreen, setActiveScreen] = useState('home'); // 'home' | 'screener' | 'completion'
  const [activeBatchId, setActiveBatchId] = useState('');
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load batches on component mount
  useEffect(() => {
    async function loadData() {
      const data = await studyRepo.getBatches();
      setBatches(data);
      setLoading(false);
    }
    loadData();
  }, []);

  // Memoize the currently selected batch
  const activeBatch = useMemo(() => {
    return batches.find(b => b.id === activeBatchId) || null;
  }, [batches, activeBatchId]);

  // Handle decisions updating
  const handleUpdateStatus = async (studyId, status) => {
    if (!activeBatchId) return;
    
    try {
      const updatedBatch = await studyRepo.updateStudyStatus(activeBatchId, studyId, status);
      
      // Update batches state
      setBatches(prevBatches => 
        prevBatches.map(b => b.id === activeBatchId ? updatedBatch : b)
      );
    } catch (err) {
      console.error("Error updating study status:", err);
    }
  };

  // Reset a single batch
  const handleResetBatch = async (batchId) => {
    try {
      const resetBatch = await studyRepo.resetBatch(batchId);
      
      // Update batches state
      setBatches(prevBatches => 
        prevBatches.map(b => b.id === batchId ? resetBatch : b)
      );
    } catch (err) {
      console.error("Error resetting batch:", err);
    }
  };

  // Reset all data in the app
  const handleResetAllData = async () => {
    try {
      const resetBatches = await studyRepo.resetAll();
      setBatches(resetBatches);
      setActiveScreen('home');
      setActiveBatchId('');
    } catch (err) {
      console.error("Error resetting all data:", err);
    }
  };

  // Navigate to screener
  const handleSelectBatch = (batchId) => {
    const selected = batches.find(b => b.id === batchId);
    if (!selected) return;

    setActiveBatchId(batchId);

    // Check if the batch is already completed. If so, go straight to completion, otherwise screener
    const totalStudies = selected.studies.length;
    const reviewedCount = selected.studies.filter(s => s.status !== 'undecided').length;
    
    if (reviewedCount === totalStudies && totalStudies > 0) {
      setActiveScreen('completion');
    } else {
      setActiveScreen('screener');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex flex-col justify-center items-center gap-4">
        <span className="material-symbols-outlined text-primary text-[48px] animate-spin">
          progress_activity
        </span>
        <p className="font-metadata text-sm text-on-surface-variant font-bold tracking-wide">
          LOADING EXPERIMENTAL BATCHES...
        </p>
      </div>
    );
  }

  // Simple Router Switch based on state
  switch (activeScreen) {
    case 'home':
      return (
        <HomeScreen
          batches={batches}
          onSelectBatch={handleSelectBatch}
          onResetAllData={handleResetAllData}
        />
      );
      
    case 'screener':
      return activeBatch ? (
        <ScreenerScreen
          batch={activeBatch}
          onUpdateStatus={handleUpdateStatus}
          onGoBack={() => setActiveScreen('home')}
          onBatchComplete={() => setActiveScreen('completion')}
          onResetBatch={() => handleResetBatch(activeBatchId)}
        />
      ) : (
        <div className="p-8 text-center text-error">Active batch not found.</div>
      );

    case 'completion':
      return activeBatch ? (
        <CompletionScreen
          batch={activeBatch}
          onGoBack={() => setActiveScreen('home')}
          onReviewDecisions={() => setActiveScreen('screener')}
          onResetBatch={() => handleResetBatch(activeBatchId)}
        />
      ) : (
        <div className="p-8 text-center text-error">Completed batch not found.</div>
      );

    default:
      return (
        <HomeScreen
          batches={batches}
          onSelectBatch={handleSelectBatch}
          onGoToArchive={() => setActiveScreen('archive')}
          onResetAllData={handleResetAllData}
        />
      );
  }
}

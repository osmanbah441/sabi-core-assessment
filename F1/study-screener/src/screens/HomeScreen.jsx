import React, { useState } from 'react';
import AvailableBatchCard from '../components/ui/AvailableBatchCard';
import SearchBar from '../components/ui/SearchBar';


export default function HomeScreen({
  batches,
  onSelectBatch,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter batches based on title search
  const filteredBatches = batches.filter(batch =>
    batch.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="tonal-layer-0 min-h-screen text-on-surface flex flex-col justify-between selection:bg-primary-fixed-dim selection:text-on-primary-fixed">
      
      {/* Main Content Area */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-container-padding py-12">
        {/* Welcome Header */}
        <section className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant/20 pb-8">
          <h1 className="font-display-title text-display-title text-on-surface mb-2 font-black leading-none ">
            Research Screener
          </h1>
        </section>
       

        {/* Refactored Centered Search Bar */}
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        {/* Available Batches Grid */}
        <section className="flex flex-col gap-6">
          {filteredBatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBatches.map((batch) => (
                <AvailableBatchCard
                  key={batch.id}
                  batch={batch}
                  onSelect={() => onSelectBatch(batch.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white border border-dashed border-outline-variant/60 rounded-2xl p-8">
              <span className="material-symbols-outlined text-[48px] text-outline/50 mb-3 block">
                search_off
              </span>
              <h4 className="font-metadata text-lg text-on-surface font-semibold">No batches match your search</h4>
              <p className="text-on-surface-variant text-xs mt-1">Try refining your search text.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
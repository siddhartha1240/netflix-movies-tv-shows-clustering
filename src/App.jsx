import { useState, useCallback } from 'react';
import { Menu, AlertCircle, Sparkles } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './components/layout/Sidebar';
import OverviewPage from './components/pages/OverviewPage';
import EdaPage from './components/pages/EdaPage';
import MlClusteringPage from './components/pages/MlClusteringPage';
import ContentExplorerPage from './components/pages/ContentExplorerPage';
import SimilarityPage from './components/pages/SimilarityPage';
import AboutPage from './components/pages/AboutPage';
import TitleDetailModal from './components/ui/TitleDetailModal';
import { useDashboardData } from './hooks/useDashboardData';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTitleModal, setSelectedTitleModal] = useState(null);
  const [similaritySeed, setSimilaritySeed] = useState(null);

  const {
    summary,
    mlResults,
    catalog,
    tfidfSimilar,
    svdBuffer,
    coreLoading,
    catalogLoading,
    similarityLoading,
    error,
    ensureSimilarityData,
  } = useDashboardData();

  const handleExploreSimilar = useCallback((item) => {
    setSimilaritySeed(item);
    setActiveTab('similarity');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen bg-[#141414] text-zinc-100 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 border-b border-white/[0.07] bg-[#141414]/85 backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/assets/netflix-wordmark.svg"
                alt="Netflix"
                className="h-4 w-auto shrink-0 lg:hidden"
              />
              <span className="text-zinc-600 shrink-0 lg:hidden">/</span>
              <span className="text-xs sm:text-sm font-semibold text-white truncate">
                {activeNav?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('similarity')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-[#E50914]/20 border border-white/10 hover:border-[#E50914]/40 text-xs text-zinc-200 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E50914]" />
              Similarity Finder
            </button>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400 whitespace-nowrap">
              7,787 <span className="hidden sm:inline">Records</span>
            </span>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1480px] w-full mx-auto">
          {error && (
            <div className="mb-6 rounded-xl p-4 bg-red-500/15 border border-red-500/40 flex items-center gap-3 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewPage
              summary={summary}
              mlResults={mlResults}
              loading={coreLoading}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'eda' && (
            <EdaPage summary={summary} loading={coreLoading} />
          )}

          {activeTab === 'ml' && (
            <MlClusteringPage
              mlResults={mlResults}
              catalog={catalog}
              loading={coreLoading}
              onSelectTitle={setSelectedTitleModal}
            />
          )}

          {activeTab === 'explorer' && (
            <ContentExplorerPage
              catalog={catalog}
              summary={summary}
              mlResults={mlResults}
              loading={coreLoading || catalogLoading}
              onSelectTitle={setSelectedTitleModal}
            />
          )}

          {activeTab === 'similarity' && (
            <SimilarityPage
              catalog={catalog}
              mlResults={mlResults}
              tfidfSimilar={tfidfSimilar}
              svdBuffer={svdBuffer}
              similarityLoading={similarityLoading}
              ensureSimilarityData={ensureSimilarityData}
              seedTitle={similaritySeed}
              onChangeSeedTitle={setSimilaritySeed}
              onSelectTitle={setSelectedTitleModal}
            />
          )}

          {activeTab === 'about' && <AboutPage />}
        </main>

        {/* Subtle Footer Disclaimer */}
        <footer className="px-6 py-4 border-t border-white/[0.06] text-[11px] text-zinc-500 flex flex-wrap items-center justify-between gap-2 max-w-[1480px] w-full mx-auto">
          <span>
            Independent educational project for the Labmentix Machine Learning Internship by P Siddhartha — not affiliated with or endorsed by Netflix, Inc.
          </span>
          <span className="font-mono">
            Historical Dataset Snapshot (7,787 titles) • K-Means (k=7)
          </span>
        </footer>
      </div>

      <TitleDetailModal
        item={selectedTitleModal}
        clusters={mlResults?.clusters}
        onClose={() => setSelectedTitleModal(null)}
        onExploreSimilar={handleExploreSimilar}
      />
    </div>
  );
}

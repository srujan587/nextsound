import { lazy, Suspense, useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import {
  Header,
  Footer,
  SideBar,
  ScrollToTop,
  Loader,
  ErrorBoundary,
  DemoModeBadge,
} from "@/common";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { MiniPlayer } from "@/components/ui/MiniPlayer";
import { QueueDrawer } from "@/components/ui/QueueDrawer";
import { useAudioPlayerContext } from "@/context/audioPlayerContext";

import "react-loading-skeleton/dist/skeleton.css";
import "swiper/css";

const Home = lazy(() => import("./pages/Home"));
const NotFound = lazy(() => import("./pages/NotFound"));

const App = () => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const audio = useAudioPlayerContext();

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K to open command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }

      // Cmd+Q or Ctrl+Q to open queue
      if ((e.metaKey || e.ctrlKey) && e.key === 'q') {
        e.preventDefault();
        audio.openQueue();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [audio]);

  return (
    <>
      <SideBar />
      <Header
        onOpenSearch={() => setIsCommandPaletteOpen(true)}
        onOpenQueue={() => audio.openQueue()}
      />
      <DemoModeBadge />
      <main className="transition-all duration-300 lg:pb-14 md:pb-4 sm:pb-2 xs:pb-1 pb-0 bg-white dark:bg-deep-dark min-h-screen">
        <ScrollToTop>
          <ErrorBoundary>
            <Suspense fallback={<Loader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </ScrollToTop>
      </main>

      {/* Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onItemSelect={() => {
          // Item selection handled by CommandPalette component
        }}
      />

      <QueueDrawer />

      <MiniPlayer
        currentTrack={audio.currentTrack}
        isPlaying={audio.isPlaying}
        progress={audio.progress}
        volume={audio.volume}
        isShuffled={audio.isShuffled}
        repeatMode={audio.repeatMode}
        isMinimized={audio.isMinimized}
        onTogglePlay={audio.togglePlay}
        onSkipNext={audio.skipNext}
        onSkipPrevious={audio.skipPrevious}
        onSeek={audio.seek}
        onVolumeChange={audio.setVolume}
        onToggleShuffle={audio.toggleShuffle}
        onToggleRepeat={audio.toggleRepeat}
        onToggleFavorite={audio.toggleFavorite}
        onToggleMinimize={audio.toggleMinimize}
        onClose={audio.closePlayer}
      />

      <Footer />
    </>
  );
};

export default App;

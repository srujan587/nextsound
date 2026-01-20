import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiTrash2, FiMenu, FiPlay } from "react-icons/fi";

import { useAudioPlayerContext } from "@/context/audioPlayerContext";
import { getImageUrl, cn } from "@/utils";

export const QueueDrawer: React.FC = () => {
  const {
    isQueueOpen,
    closeQueue,
    queue,
    currentTrack,
    isPlaying,
    playFromQueue,
    removeFromQueue,
    moveQueueItem,
    openQueue,
  } = useAudioPlayerContext();

  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const nowPlayingTitle = useMemo(() => {
    return currentTrack?.title || currentTrack?.name || "Nothing playing";
  }, [currentTrack]);

  const nowPlayingArtist = useMemo(() => {
    return currentTrack?.artist || "—";
  }, [currentTrack]);

  return (
    <AnimatePresence>
      {isQueueOpen && (
        <>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close queue"
            className="fixed inset-0 bg-black/40 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeQueue}
          />

          {/* Drawer */}
          <motion.aside
            className={cn(
              "fixed top-0 right-0 h-full w-[360px] max-w-[92vw] z-50",
              "bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700",
              "shadow-2xl flex flex-col"
            )}
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            role="dialog"
            aria-label="Queue"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  Up Next
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Manage what plays next
                </div>
              </div>
              <button
                type="button"
                onClick={closeQueue}
                className="p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800"
                aria-label="Close queue panel"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Now Playing */}
            <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
                Now Playing
              </div>
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={getImageUrl(currentTrack?.poster_path)}
                    alt={nowPlayingTitle}
                    className="w-12 h-12 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                  />
                  {isPlaying && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-gray-900" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {nowPlayingTitle}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {nowPlayingArtist}
                  </div>
                </div>
              </div>
            </div>

            {/* Queue list */}
            <div className="flex-1 overflow-auto px-2 py-2">
              {queue.length === 0 ? (
                <div className="px-3 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                  Your queue is empty. Add songs to line them up here.
                </div>
              ) : (
                <ul className="space-y-2">
                  {queue.map((track, index) => {
                    const title = track.title || track.name || "Unknown Track";
                    const artist = track.artist || "Unknown Artist";
                    const isDragging = dragIndex === index;

                    return (
                      <li
                        key={`${track.id}-${index}`}
                        className={cn(
                          "group rounded-lg border border-gray-200 dark:border-gray-800",
                          "bg-white dark:bg-gray-900",
                          "hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                          isDragging && "opacity-60"
                        )}
                        draggable
                        onDragStart={() => setDragIndex(index)}
                        onDragEnd={() => setDragIndex(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIndex === null) return;
                          moveQueueItem(dragIndex, index);
                          setDragIndex(null);
                        }}
                      >
                        <div className="flex items-center gap-3 px-3 py-2">
                          <button
                            type="button"
                            className="shrink-0 p-2 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-gray-200 cursor-grab active:cursor-grabbing"
                            aria-label="Drag to reorder"
                            onClick={() => {
                              // also acts as an affordance to open if user taps in mobile
                              openQueue();
                            }}
                          >
                            <FiMenu className="w-4 h-4" />
                          </button>

                          <img
                            src={getImageUrl(track.poster_path)}
                            alt={title}
                            className="w-10 h-10 rounded-md object-cover border border-gray-200 dark:border-gray-700"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {title}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                              {artist}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              className="p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
                              aria-label="Play from queue"
                              onClick={() => playFromQueue(index)}
                            >
                              <FiPlay className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className="p-2 rounded-md text-gray-500 hover:text-red-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-gray-700"
                              aria-label="Remove from queue"
                              onClick={() => removeFromQueue(index)}
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
              Tip: drag items to reorder; click play to jump to a song.
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};


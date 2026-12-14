/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ClueJournalModal } from './components/ClueJournalModal';
import { Navbar } from './components/Navbar';
import { ProjectFolioModal } from './components/ProjectFolioModal';
import { RoomStage } from './components/RoomStage';
import { SpeedrunView } from './components/SpeedrunView';
import {
  findProjectById,
  ROOM_CONFIGS,
  type ProjectPlaceholderSlot,
} from './data/manorData';
import { CROSSFADE_HALF_MS } from './utils/diorama';
import {
  formatHashRoute,
  isRoomRoute,
  parseHashRoute,
  type RoomRouteId,
  type RouteId,
} from './utils/router';

export default function App() {
  const initial = parseHashRoute(window.location.hash);

  // currentRoute updates immediately for active nav tab highlight;
  // displayedRoute swaps at the dark midpoint (200ms) of the 400ms crossfade.
  const [currentRoute, setCurrentRoute] = useState<RouteId>(initial.route);
  const [displayedRoute, setDisplayedRoute] = useState<RouteId>(initial.route);
  const [isVeilDark, setIsVeilDark] = useState(false);

  const [lastVisitedRoom, setLastVisitedRoom] = useState<RoomRouteId>(
    isRoomRoute(initial.route) ? initial.route : 'foyer'
  );
  const [activeProject, setActiveProject] = useState<ProjectPlaceholderSlot | null>(
    () => (initial.projectId ? findProjectById(initial.projectId) : null)
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [cluesFound] = useState(0);
  const [clueJournalOpen, setClueJournalOpen] = useState(false);

  const displayedRouteRef = useRef<RouteId>(initial.route);
  const pendingRouteRef = useRef<RouteId | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const clearVeilTimerRef = useRef<number | null>(null);

  const clearTransitionTimers = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (clearVeilTimerRef.current !== null) {
      window.clearTimeout(clearVeilTimerRef.current);
      clearVeilTimerRef.current = null;
    }
    pendingRouteRef.current = null;
  }, []);

  const transitionToRoute = useCallback(
    (nextRoute: RouteId, nextProjectId: string | null) => {
      setCurrentRoute(nextRoute);
      if (isRoomRoute(nextRoute)) {
        setLastVisitedRoom(nextRoute);
      }

      // Already mid-transition to this exact wing (e.g. browser hashchange echo)
      if (pendingRouteRef.current === nextRoute) {
        return;
      }

      // Same wing: open/close folio immediately without a room crossfade
      if (nextRoute === displayedRouteRef.current && pendingRouteRef.current === null) {
        setActiveProject(nextProjectId ? findProjectById(nextProjectId) : null);
        return;
      }

      clearTransitionTimers();

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        displayedRouteRef.current = nextRoute;
        setDisplayedRoute(nextRoute);
        setActiveProject(nextProjectId ? findProjectById(nextProjectId) : null);
        setIsVeilDark(false);
        return;
      }

      // Phase 1 (0..200ms): Fade dark espresso veil in over outgoing room
      pendingRouteRef.current = nextRoute;
      setIsVeilDark(true);
      setActiveProject(null);

      // Phase 2 (200ms): Swap displayed wing under cover of darkness, then fade veil out (200..400ms)
      swapTimerRef.current = window.setTimeout(() => {
        displayedRouteRef.current = nextRoute;
        pendingRouteRef.current = null;
        setDisplayedRoute(nextRoute);
        setActiveProject(nextProjectId ? findProjectById(nextProjectId) : null);

        clearVeilTimerRef.current = window.setTimeout(() => {
          setIsVeilDark(false);
        }, 20);
      }, CROSSFADE_HALF_MS);
    },
    [clearTransitionTimers]
  );

  // Sync canonical hash on initial load and listen for hashchange
  useEffect(() => {
    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      window.history.replaceState(null, '', formatHashRoute('foyer'));
    }

    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      transitionToRoute(parsed.route, parsed.projectId);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      clearTransitionTimers();
    };
  }, [transitionToRoute, clearTransitionTimers]);

  const navigateTo = useCallback(
    (route: RouteId, projectId?: string | null) => {
      const nextHash = formatHashRoute(route, projectId);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      transitionToRoute(route, projectId ?? null);
    },
    [transitionToRoute]
  );

  const handleCloseProject = useCallback(() => {
    setActiveProject(null);
    const cleanHash = formatHashRoute(currentRoute);
    if (window.location.hash !== cleanHash) {
      window.history.replaceState(null, '', cleanHash);
    }
  }, [currentRoute]);

  const handleSelectHotspot = useCallback(
    (hotspot: ProjectPlaceholderSlot) => {
      navigateTo(hotspot.room, hotspot.id);
    },
    [navigateTo]
  );

  const isAnyModalOpen = activeProject !== null || clueJournalOpen;

  return (
    <div className="min-h-screen bg-[#120e0b] text-[#e9dec9]">
      <Navbar
        currentRoute={currentRoute}
        lastVisitedRoom={lastVisitedRoom}
        soundEnabled={soundEnabled}
        cluesFound={cluesFound}
        onNavigate={(route) => navigateTo(route)}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onOpenClueJournal={() => setClueJournalOpen(true)}
      />

      <div className="relative">
        {displayedRoute === 'speedrun' ? (
          <SpeedrunView
            lastVisitedRoom={lastVisitedRoom}
            onReturnToManor={() => navigateTo(lastVisitedRoom)}
            onOpenProject={(project) => navigateTo(project.room, project.id)}
            onOpenFoyerSlot={(slotId) => navigateTo('foyer', slotId)}
          />
        ) : (
          <RoomStage
            room={ROOM_CONFIGS[displayedRoute]}
            isModalOpen={isAnyModalOpen}
            onSelectHotspot={handleSelectHotspot}
            onNavigateRoom={(roomId) => navigateTo(roomId)}
          />
        )}

        {/* 400ms Dark Crossfade Curtain (200ms in -> swap -> 200ms out) */}
        <div
          aria-hidden="true"
          data-testid="room-transition-veil"
          data-transitioning={isVeilDark ? 'true' : 'false'}
          className={`pointer-events-none fixed inset-x-0 top-16 bottom-0 z-35 bg-[#120e0b] transition-opacity duration-200 ease-in-out ${
            isVeilDark ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      <ProjectFolioModal
        project={activeProject}
        onClose={handleCloseProject}
      />

      <ClueJournalModal
        open={clueJournalOpen}
        cluesFound={cluesFound}
        onClose={() => setClueJournalOpen(false)}
        onGoToSafeStub={() => navigateTo('foyer', 'hidden-safe-stub')}
      />
    </div>
  );
}

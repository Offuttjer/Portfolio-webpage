/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { readStoredSoundPreference, soundEngine } from './audio/soundEngine';
import { InventoryModal } from './components/InventoryModal';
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
  collectInventoryItem,
  countCollectedInventoryItems,
  INVENTORY_ITEMS,
  readInventoryState,
  recordSecretPassageDiscovery,
  writeInventoryState,
  type InventoryState,
} from './utils/inventory';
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
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readStoredSoundPreference());
  const [inventory, setInventory] = useState<InventoryState>(() => readInventoryState());
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const inventoryCount = countCollectedInventoryItems(inventory);
  const inventoryTotal = INVENTORY_ITEMS.length;
  const prevModalOpenRef = useRef(false);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled, false);
  }, [soundEnabled]);

  useEffect(() => {
    const onFirstGesture = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true, capture: true });
    window.addEventListener('keydown', onFirstGesture, { once: true, passive: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture, { capture: true });
      window.removeEventListener('keydown', onFirstGesture, { capture: true });
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next, next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (activeProject?.id !== 'library-pillar-clue-scrap' || inventory.hasClue) {
      return;
    }
    soundEngine.playDiscoveryChime();
    setInventory((prev) => {
      const next = collectInventoryItem(prev, 'clue');
      writeInventoryState(next);
      return next;
    });
  }, [activeProject, inventory.hasClue]);

  const handleSecretPassageFound = useCallback((passageKey: string) => {
    setInventory((prev) => {
      const next = recordSecretPassageDiscovery(prev, passageKey);
      if (next !== prev) {
        writeInventoryState(next);
        soundEngine.playDiscoveryChime();
      }
      return next;
    });
  }, []);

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
      soundEngine.playRoomTransition();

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

  const isAnyModalOpen = activeProject !== null || inventoryOpen;

  useEffect(() => {
    if (isAnyModalOpen !== prevModalOpenRef.current) {
      prevModalOpenRef.current = isAnyModalOpen;
      if (isAnyModalOpen) {
        soundEngine.playModalOpen();
      } else {
        soundEngine.playModalClose();
      }
    }
  }, [isAnyModalOpen]);

  return (
    <div className="min-h-screen bg-[#120e0b] text-[#e9dec9]">
      <Navbar
        currentRoute={currentRoute}
        lastVisitedRoom={lastVisitedRoom}
        soundEnabled={soundEnabled}
        inventoryCount={inventoryCount}
        inventoryTotal={inventoryTotal}
        onNavigate={(route) => navigateTo(route)}
        onToggleSound={handleToggleSound}
        onOpenInventory={() => setInventoryOpen(true)}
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
            onSecretPassageFound={handleSecretPassageFound}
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
        hasCollectedLibraryClue={inventory.hasClue}
      />

      <InventoryModal
        open={inventoryOpen}
        inventory={inventory}
        onClose={() => setInventoryOpen(false)}
        onNavigateToItem={(route, projectId) => navigateTo(route, projectId)}
      />
    </div>
  );
}

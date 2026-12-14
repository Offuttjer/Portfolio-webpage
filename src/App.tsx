/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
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
import {
  formatHashRoute,
  isRoomRoute,
  parseHashRoute,
  type RoomRouteId,
  type RouteId,
} from './utils/router';

export default function App() {
  const initial = parseHashRoute(window.location.hash);

  const [currentRoute, setCurrentRoute] = useState<RouteId>(initial.route);
  const [lastVisitedRoom, setLastVisitedRoom] = useState<RoomRouteId>(
    isRoomRoute(initial.route) ? initial.route : 'foyer'
  );
  const [activeProject, setActiveProject] = useState<ProjectPlaceholderSlot | null>(
    () => (initial.projectId ? findProjectById(initial.projectId) : null)
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [cluesFound] = useState(0);
  const [clueJournalOpen, setClueJournalOpen] = useState(false);

  // Sync canonical hash on initial load and listen for hashchange
  useEffect(() => {
    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      window.history.replaceState(null, '', formatHashRoute('foyer'));
    }

    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setCurrentRoute(parsed.route);
      if (isRoomRoute(parsed.route)) {
        setLastVisitedRoom(parsed.route);
      }
      setActiveProject(parsed.projectId ? findProjectById(parsed.projectId) : null);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback((route: RouteId, projectId?: string | null) => {
    const nextHash = formatHashRoute(route, projectId);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setCurrentRoute(route);
    if (isRoomRoute(route)) {
      setLastVisitedRoom(route);
    }
    setActiveProject(projectId ? findProjectById(projectId) : null);
  }, []);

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

      {currentRoute === 'speedrun' ? (
        <SpeedrunView
          lastVisitedRoom={lastVisitedRoom}
          onReturnToManor={() => navigateTo(lastVisitedRoom)}
          onOpenProject={(project) => navigateTo(project.room, project.id)}
          onOpenFoyerSlot={(slotId) => navigateTo('foyer', slotId)}
        />
      ) : (
        <RoomStage
          room={ROOM_CONFIGS[currentRoute]}
          onSelectHotspot={handleSelectHotspot}
          onNavigateRoom={(roomId) => navigateTo(roomId)}
        />
      )}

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

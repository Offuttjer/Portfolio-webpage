import { useState } from 'react';
import { ROOM_CONFIGS, ROOM_ORDER } from '../data/manorData';
import {
  formatHashRoute,
  resolveSpeedrunToggleTarget,
  type RoomRouteId,
  type RouteId,
} from '../utils/router';

interface NavbarProps {
  currentRoute: RouteId;
  lastVisitedRoom: RoomRouteId;
  soundEnabled: boolean;
  inventoryCount: number;
  inventoryTotal: number;
  onNavigate: (route: RouteId) => void;
  onToggleSound: () => void;
  onOpenInventory: () => void;
}

export function Navbar({
  currentRoute,
  lastVisitedRoom,
  soundEnabled,
  inventoryCount,
  inventoryTotal,
  onNavigate,
  onToggleSound,
  onOpenInventory,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isSpeedrun = currentRoute === 'speedrun';
  const speedrunTarget = resolveSpeedrunToggleTarget(currentRoute, lastVisitedRoom);

  const handleRoomClick = (roomId: RoomRouteId) => {
    setMobileMenuOpen(false);
    onNavigate(roomId);
  };

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-[rgba(197,155,83,0.28)] bg-[#120e0b]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:gap-8">
        {/* Left — Brand Identity */}
        <a
          href={formatHashRoute('foyer')}
          onClick={(e) => {
            e.preventDefault();
            handleRoomClick('foyer');
          }}
          className="group flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c59b53]"
          aria-label="Jeremy Offutt — Fablewright Manor, go to The Grand Foyer"
        >
          <span aria-hidden="true" className="text-lg leading-none">
            🏰
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-semibold tracking-[0.12em] text-[#e9dec9] transition-colors duration-150 group-hover:text-[#c59b53] sm:text-lg whitespace-nowrap">
              JEREMY OFFUTT
            </span>
            <span className="mt-0.5 font-mono text-[10px] tracking-[0.2em] text-[#a8967c] whitespace-nowrap">
              FABLEWRIGHT MANOR
            </span>
          </span>
        </a>

        {/* Center — 4 Manor Wing Tabs (Desktop) */}
        <nav
          aria-label="Manor Wings"
          className="hidden items-center gap-1.5 md:flex"
        >
          {ROOM_ORDER.map((roomId) => {
            const room = ROOM_CONFIGS[roomId];
            const isActive = currentRoute === roomId;
            return (
              <a
                key={roomId}
                href={formatHashRoute(roomId)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleRoomClick(roomId);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-3.5 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] ${
                  isActive
                    ? 'border-[#c59b53]/65 bg-[#c59b53]/14 text-[#e9dec9]'
                    : 'border-transparent text-[#a8967c] hover:border-[rgba(197,155,83,0.28)] hover:bg-[#1c1511] hover:text-[#e9dec9]'
                }`}
              >
                <span aria-hidden="true" className="text-sm leading-none">
                  {room.navEmoji}
                </span>
                <span className="font-body text-[15px] font-medium">
                  {room.navLabel}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Right — Utility Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Compact Inventory Button (visible sm+ in top bar, also in mobile drawer) */}
          <button
            type="button"
            onClick={onOpenInventory}
            data-testid="inventory-open-btn"
            aria-label={`Inventory: ${inventoryCount} of ${inventoryTotal} items collected`}
            className="hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-[rgba(197,155,83,0.34)] bg-[#1c1511] px-3 font-body text-xs font-medium text-[#e9dec9] transition-colors duration-150 hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] sm:inline-flex"
          >
            <span>Inventory</span>
            <span className="font-mono text-[11px] tabular-nums text-[#c59b53]">
              ({inventoryCount})
            </span>
          </button>

          {/* Sound Toggle Button (visible sm+ in top bar, also in mobile drawer) */}
          <button
            type="button"
            onClick={onToggleSound}
            data-testid="sound-toggle-btn"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute manor sound effects' : 'Unmute manor sound effects'}
            title={soundEnabled ? 'Sound On — Click to Mute' : 'Sound Muted — Click to Unmute'}
            className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-sm border text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53] sm:inline-flex ${
              soundEnabled
                ? 'border-[#c59b53]/60 bg-[#c59b53]/15 text-[#e9dec9]'
                : 'border-[rgba(197,155,83,0.3)] bg-[#1c1511] text-[#a8967c] hover:border-[#c59b53] hover:text-[#e9dec9]'
            }`}
          >
            <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
          </button>

          {/* Recruiter Speedrun Toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate(speedrunTarget);
            }}
            aria-label={
              isSpeedrun
                ? `Return to ${ROOM_CONFIGS[lastVisitedRoom].roomTitle}`
                : 'Open Recruiter Speedrun 60-Second Briefing'
            }
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9dec9] sm:px-4 sm:text-sm ${
              isSpeedrun
                ? 'border-[#c59b53] bg-[#1c1511] text-[#c59b53] hover:bg-[#c59b53]/15'
                : 'border-[#c59b53] bg-[#c59b53] text-[#120e0b] hover:bg-[#d6ad63]'
            }`}
          >
            <span aria-hidden="true">{isSpeedrun ? '🏰' : '⚡'}</span>
            <span className="hidden font-body font-semibold sm:inline">
              {isSpeedrun ? 'Return to Manor' : 'Recruiter Speedrun'}
            </span>
            <span className="font-body font-semibold sm:hidden">
              {isSpeedrun ? 'Manor' : 'Speedrun'}
            </span>
          </button>

          {/* Mobile Wing & Utility Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-wing-nav"
            aria-label="Toggle manor wings navigation"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#1c1511] font-mono text-sm text-[#e9dec9] transition-colors duration-150 hover:border-[#c59b53] md:hidden"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav (Only visible when expanded on small viewports) */}
      {mobileMenuOpen && (
        <nav
          id="mobile-wing-nav"
          aria-label="Manor Wings Mobile"
          className="border-b border-[rgba(197,155,83,0.32)] bg-[#120e0b]/98 px-4 py-3 shadow-2xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {ROOM_ORDER.map((roomId) => {
              const room = ROOM_CONFIGS[roomId];
              const isActive = currentRoute === roomId;
              return (
                <a
                  key={roomId}
                  href={formatHashRoute(roomId)}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRoomClick(roomId);
                  }}
                  className={`flex min-h-[44px] items-center gap-2 rounded-sm border px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'border-[#c59b53]/70 bg-[#c59b53]/15 text-[#e9dec9]'
                      : 'border-[rgba(197,155,83,0.2)] bg-[#1c1511] text-[#a8967c] hover:text-[#e9dec9]'
                  }`}
                >
                  <span aria-hidden="true">{room.navEmoji}</span>
                  <span className="font-body font-medium">{room.navLabel}</span>
                </a>
              );
            })}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-[rgba(197,155,83,0.18)] pt-2.5 sm:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenInventory();
              }}
              aria-label={`Inventory: ${inventoryCount} of ${inventoryTotal} items collected`}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#1c1511] px-3 font-body text-xs font-medium text-[#e9dec9]"
            >
              <span>Inventory</span>
              <span className="font-mono text-[11px] tabular-nums text-[#c59b53]">
                ({inventoryCount})
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute manor sound effects' : 'Unmute manor sound effects'}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#1c1511] px-3 font-mono text-xs text-[#e9dec9]"
            >
              <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
              <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

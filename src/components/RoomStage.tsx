import { ASSET_MANIFEST } from '../config/assetManifest';
import type { ProjectPlaceholderSlot, RoomConfig } from '../data/manorData';
import { formatHashRoute, type RoomRouteId } from '../utils/router';
import { DioramaStage } from './DioramaStage';

interface RoomStageProps {
  room: RoomConfig;
  isModalOpen?: boolean;
  onSelectHotspot: (hotspot: ProjectPlaceholderSlot) => void;
  onNavigateRoom: (roomId: RoomRouteId) => void;
  onSecretPassageFound?: (passageKey: string) => void;
}

export function RoomStage({
  room,
  isModalOpen = false,
  onSelectHotspot,
  onNavigateRoom,
  onSecretPassageFound,
}: RoomStageProps) {
  const manifestRoom = ASSET_MANIFEST.rooms[room.id];

  if (manifestRoom.midground) {
    return (
      <DioramaStage
        room={room}
        midgroundSrc={manifestRoom.midground}
        foregroundSrc={manifestRoom.foreground}
        isModalOpen={isModalOpen}
        onSelectHotspot={onSelectHotspot}
        onNavigateRoom={onNavigateRoom}
        onSecretPassageFound={onSecretPassageFound}
      />
    );
  }

  return (
    <main
      key={room.id}
      className="room-crossfade relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-[#120e0b] px-3 py-4 sm:px-6 sm:py-5"
    >
      {/* Dominant 16:9 2.5D Diorama Stage Viewport */}
      <section
        aria-label={`${room.roomTitle} diorama stage`}
        className="relative flex w-full max-w-[1380px] flex-col justify-between overflow-hidden rounded-sm border border-[rgba(197,155,83,0.35)] bg-[#1c1511] shadow-[0_28px_80px_rgba(0,0,0,0.72)] min-h-[280px] md:block md:aspect-[16/9] md:max-h-[calc(100vh-6.25rem)]"
      >
        {/* LAYER 1: Midground Painting Plate (Manifest asset or Clean Backdrop Grid) */}
        <div
          data-testid={`midground-plate-${room.id}`}
          className="blueprint-grid absolute inset-0"
        >
          {manifestRoom.midground ? (
            <img
              src={manifestRoom.midground}
              alt={`${room.roomTitle} midground illustration`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="stage-vignette h-full w-full" />
          )}
        </div>

        {/* LAYER 2: Foreground Cutout Frame Overlay */}
        <div
          data-testid={`foreground-plate-${room.id}`}
          className="pointer-events-none absolute inset-0"
        >
          {manifestRoom.foreground ? (
            <img
              src={manifestRoom.foreground}
              alt={`${room.roomTitle} foreground cutout`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            /* Subtle perimeter frame line representing foreground cutout boundary */
            <div className="absolute inset-2.5 rounded-sm border border-dashed border-[rgba(92,141,137,0.32)] sm:inset-4" />
          )}
        </div>

        {/* Top Perimeter Plate Labels (Zero center-stage obstruction on desktop; clean stack on mobile) */}
        <div className="relative z-20 flex flex-col gap-2 p-4 sm:p-5 md:pointer-events-none md:absolute md:inset-x-0 md:top-0 md:flex-row md:items-start md:justify-between md:p-6">
          {/* Top-Left: Midground Plate Placeholder Label */}
          <div className="max-w-md rounded-sm border border-dashed border-[rgba(197,155,83,0.42)] bg-[#120e0b]/90 px-3.5 py-2 backdrop-blur-xs">
            <p className="font-mono text-[11px] text-[#c59b53]">
              [IMAGE PLACEHOLDER: {room.midground.filename}]
            </p>
            <p className="mt-0.5 font-body text-xs text-[#a8967c]">
              {room.midground.description}
            </p>
          </div>

          {/* Top-Right: Foreground Cutout Plate Placeholder Label */}
          <div className="max-w-md rounded-sm border border-dashed border-[rgba(92,141,137,0.45)] bg-[#120e0b]/90 px-3.5 py-2 backdrop-blur-xs md:text-right">
            <p className="font-mono text-[11px] text-[#5c8d89]">
              [IMAGE PLACEHOLDER: {room.foreground.filename}]
            </p>
            <p className="mt-0.5 font-body text-xs text-[#a8967c]">
              {room.foreground.description}
            </p>
          </div>
        </div>

        {/* Desktop Interactive Hotspot Markers (No scale() hover transforms) */}
        <div className="hidden md:block">
          {room.hotspots.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => onSelectHotspot(hotspot)}
              style={{
                left: `${hotspot.position.x}%`,
                top: `${hotspot.position.y}%`,
              }}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 max-w-[235px] rounded-sm border border-[rgba(197,155,83,0.42)] bg-[#120e0b]/92 px-3.5 py-2.5 text-left backdrop-blur-xs transition-colors duration-150 hover:border-[#e08a42] hover:bg-[#1c1511]/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
            >
              <span className="block font-display text-base font-semibold leading-tight text-[#e9dec9] transition-colors group-hover:text-[#e08a42]">
                {hotspot.hotspotLabel}
              </span>
              <span className="mt-1 block font-mono text-[10px] leading-snug text-[#a8967c]">
                {hotspot.placeholderTag}
              </span>
            </button>
          ))}

          {/* Arched Doorway Links (Wing I Foyer) */}
          {room.doorways?.map((doorway) => (
            <a
              key={doorway.target}
              href={formatHashRoute(doorway.target)}
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoom(doorway.target);
              }}
              style={{
                left: `${doorway.position.x}%`,
                top: `${doorway.position.y}%`,
              }}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-[rgba(92,141,137,0.48)] bg-[#120e0b]/92 px-3.5 py-2 text-left backdrop-blur-xs transition-colors duration-150 hover:border-[#c59b53] hover:bg-[#1c1511]/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
            >
              <span className="flex items-center gap-1.5 font-display text-sm font-semibold text-[#e9dec9] transition-colors group-hover:text-[#c59b53] whitespace-nowrap">
                <span aria-hidden="true">{doorway.emoji}</span>
                <span>Archway → {doorway.label}</span>
              </span>
              <span className="mt-0.5 block font-mono text-[10px] text-[#5c8d89] whitespace-nowrap">
                {doorway.wingNote}
              </span>
            </a>
          ))}
        </div>

        {/* Quiet Bottom-Left Room Title Plate */}
        <div className="relative z-20 p-4 pt-6 sm:p-5 md:pointer-events-none md:absolute md:bottom-5 md:left-5 md:p-0">
          <div
            data-testid="room-title-plate"
            className="inline-block rounded-sm border border-[rgba(197,155,83,0.34)] bg-[#120e0b]/92 px-4 py-2.5 backdrop-blur-xs sm:px-5 sm:py-3"
          >
            <p className="font-mono text-[11px] tracking-wide text-[#c59b53]">
              {room.wingKicker}
            </p>
            <h1 className="mt-0.5 font-display text-xl font-semibold leading-tight text-[#e9dec9] sm:text-2xl">
              {room.roomTitle}
            </h1>
          </div>
        </div>
      </section>

      {/* Mobile Interactive Hotspot List (Ensures clean touch targets >= 44px without overlapping on 390px viewports) */}
      <section
        aria-label={`${room.roomTitle} interactive placeholders`}
        className="mt-4 w-full max-w-[1380px] space-y-2.5 md:hidden"
      >
        <p className="font-mono text-[11px] text-[#a8967c]">
          Stage Hotspots ({room.hotspots.length})
        </p>
        <div className="grid grid-cols-1 gap-2">
          {room.hotspots.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => onSelectHotspot(hotspot)}
              className="flex min-h-[48px] w-full flex-col items-start rounded-sm border border-[rgba(197,155,83,0.32)] bg-[#1c1511] px-4 py-3 text-left transition-colors hover:border-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
            >
              <span className="font-display text-lg font-semibold text-[#e9dec9]">
                {hotspot.hotspotLabel}
              </span>
              <span className="mt-0.5 font-mono text-[11px] text-[#a8967c]">
                {hotspot.placeholderTag}
              </span>
            </button>
          ))}
        </div>

        {room.doorways && room.doorways.length > 0 && (
          <div className="pt-2">
            <p className="mb-2 font-mono text-[11px] text-[#5c8d89]">
              Arched Doorways
            </p>
            <div className="grid grid-cols-1 gap-2">
              {room.doorways.map((doorway) => (
                <a
                  key={doorway.target}
                  href={formatHashRoute(doorway.target)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateRoom(doorway.target);
                  }}
                  className="flex min-h-[46px] items-center justify-between rounded-sm border border-[rgba(92,141,137,0.4)] bg-[#1c1511] px-4 py-2.5 text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53]"
                >
                  <span className="font-display text-base font-semibold">
                    <span aria-hidden="true" className="mr-2">
                      {doorway.emoji}
                    </span>
                    {doorway.label}
                  </span>
                  <span className="font-mono text-[11px] text-[#5c8d89]">
                    Enter →
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

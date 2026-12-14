export type RoomRouteId = 'foyer' | 'arcade' | 'theater' | 'library';
export type RouteId = RoomRouteId | 'speedrun';

export interface ParsedHashRoute {
  route: RouteId;
  projectId: string | null;
}

const VALID_ROUTES = new Set<RouteId>(['foyer', 'arcade', 'theater', 'library', 'speedrun']);
const ROOM_ROUTES = new Set<RoomRouteId>(['foyer', 'arcade', 'theater', 'library']);

export function isRoomRoute(route: RouteId): route is RoomRouteId {
  return ROOM_ROUTES.has(route as RoomRouteId);
}

export function parseHashRoute(rawHash: string): ParsedHashRoute {
  const cleaned = rawHash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/') {
    return { route: 'foyer', projectId: null };
  }

  const [pathPart, queryPart] = cleaned.split('?');
  const normalizedPath = pathPart.replace(/^\/+|\/+$/g, '').toLowerCase();

  const route: RouteId = VALID_ROUTES.has(normalizedPath as RouteId)
    ? (normalizedPath as RouteId)
    : 'foyer';

  let projectId: string | null = null;
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const candidate = params.get('project')?.trim();
    if (candidate) {
      projectId = candidate;
    }
  }

  return { route, projectId };
}

export function formatHashRoute(route: RouteId, projectId?: string | null): string {
  const base = `#/${route}`;
  if (projectId && projectId.trim()) {
    return `${base}?project=${encodeURIComponent(projectId.trim())}`;
  }
  return base;
}

export function resolveSpeedrunToggleTarget(
  currentRoute: RouteId,
  lastVisitedRoom: RoomRouteId
): RouteId {
  if (currentRoute === 'speedrun') {
    return lastVisitedRoom;
  }
  return 'speedrun';
}

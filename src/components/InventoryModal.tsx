import { useEffect } from 'react';
import {
  countCollectedInventoryItems,
  getInventoryItemViews,
  INVENTORY_ITEMS,
  type InventoryState,
} from '../utils/inventory';
import type { RoomRouteId } from '../utils/router';

interface InventoryModalProps {
  open: boolean;
  inventory: InventoryState;
  onClose: () => void;
  onNavigateToItem: (route: RoomRouteId, projectId: string) => void;
}

export function InventoryModal({
  open,
  inventory,
  onClose,
  onNavigateToItem,
}: InventoryModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const itemViews = getInventoryItemViews(inventory);
  const collectedCount = countCollectedInventoryItems(inventory);
  const totalCount = INVENTORY_ITEMS.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-[#0a0705]/78 backdrop-blur-xs sm:justify-end"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-drawer-title"
        data-testid="inventory-modal"
        className="folio-surface relative flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[rgba(197,155,83,0.34)] p-6 shadow-[-24px_0_64px_rgba(0,0,0,0.75)] sm:p-7"
      >
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[rgba(197,155,83,0.22)] pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c59b53] tabular-nums">
                Fablewright Manor · {collectedCount} of {totalCount} Collected
              </p>
              <h2
                id="inventory-drawer-title"
                className="mt-1 font-display text-2xl font-semibold text-[#e9dec9]"
              >
                Inventory
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Inventory"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[rgba(197,155,83,0.3)] bg-[#120e0b] font-mono text-sm text-[#a8967c] transition-colors hover:border-[#c59b53] hover:text-[#e9dec9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
            >
              ✕
            </button>
          </div>

          <p className="mt-4 font-body text-sm leading-relaxed text-[#a8967c]">
            Items and discoveries gathered while exploring the manor wings.
          </p>

          {/* Collectible Item List (Extensible via INVENTORY_ITEMS) */}
          <ul className="mt-5 divide-y divide-[rgba(197,155,83,0.18)] border-y border-[rgba(197,155,83,0.18)]">
            {itemViews.map((item) => (
              <li
                key={item.id}
                data-testid={`inventory-item-${item.id}`}
                data-collected={item.isCollected ? 'true' : 'false'}
                className="py-4"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xs border text-xs ${
                        item.isCollected
                          ? 'border-[#c59b53]/70 bg-[#c59b53]/16 text-[#f3d188]'
                          : 'border-[rgba(197,155,83,0.22)] bg-[#120e0b] text-[#786a58]'
                      }`}
                    >
                      {item.id === 'secret-passage' ? '🚪' : item.id === 'clue' ? '📜' : '◆'}
                    </span>
                    <div>
                      <h3
                        className={`font-display text-lg font-semibold leading-snug ${
                          item.isCollected ? 'text-[#e9dec9]' : 'text-[#a8967c]'
                        }`}
                      >
                        {item.label}
                      </h3>
                      <p className="font-mono text-[10.5px] text-[#8d7d66]">
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-[11px] font-medium whitespace-nowrap ${
                      item.isCollected ? 'text-[#d8b168]' : 'text-[#7f715e]'
                    }`}
                  >
                    {item.isCollected ? 'Collected' : 'Not found'}
                  </span>
                </div>

                <p className="mt-2.5 pl-9 font-body text-sm leading-relaxed text-[#a8967c]">
                  {item.detailText}
                </p>

                {item.isCollected && item.action && (
                  <div className="mt-3 pl-9">
                    <button
                      type="button"
                      data-testid={`inventory-action-${item.id}`}
                      onClick={() => {
                        onClose();
                        onNavigateToItem(item.action!.route, item.action!.projectId);
                      }}
                      className="inline-flex items-center gap-1.5 font-body text-sm font-medium text-[#c59b53] underline decoration-[#c59b53]/45 underline-offset-4 transition-colors hover:text-[#f0c778] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
                    >
                      <span>{item.action.label}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-end border-t border-[rgba(197,155,83,0.18)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-sm border border-[rgba(197,155,83,0.42)] bg-[#120e0b] px-4 py-2 font-body text-sm text-[#e9dec9] transition-colors hover:border-[#c59b53] hover:text-[#c59b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b53]"
          >
            Close Inventory
          </button>
        </div>
      </div>
    </div>
  );
}

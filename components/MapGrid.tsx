/**
 * ===== MAP GRID COMPONENT =====
 * Renders the 2D grid visually using CSS grid.
 * Each cell is colored based on its type.
 */

import { type Cell, GRID_ROWS, GRID_COLS } from "@/lib/gridMap";
import { Car, MapPin } from "lucide-react";

interface MapGridProps {
  grid: Cell[][];
  highlightedLocation: string | null;
}

/** Maps cell types to Tailwind background classes */
function getCellClasses(cell: Cell, highlighted: boolean): string {
  const base = "w-full aspect-square flex items-center justify-center text-xs font-mono font-bold transition-all duration-300 border border-map-grid-line";

  switch (cell.type) {
    case "ROAD":
      return `${base} bg-map-road`;
    case "LOCATION":
      return `${base} bg-map-location border-2 border-map-location-border rounded-full ${highlighted ? "ring-4 ring-map-highlight scale-110 shadow-lg" : "shadow-sm"}`;
    case "CAR":
      return `${base} bg-map-car text-primary-foreground rounded-full shadow-md scale-110`;
    case "DESTINATION":
      return `${base} bg-map-destination text-destructive-foreground rounded-full shadow-md scale-110`;
    case "PATH":
      return `${base} ${cell.label ? "bg-map-path text-foreground rounded-full shadow-md" : "bg-map-path"} `;
    case "BLOCKED":
      return `${base} bg-map-blocked`;
    default:
      return `${base} bg-map-empty`;
  }
}

const MapGrid = ({ grid, highlightedLocation }: MapGridProps) => {
  return (
    <div className="bg-card rounded-lg border p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-muted-foreground mb-3 font-mono uppercase tracking-wider">
        Map View
      </h2>
      <div
        className="grid gap-0"
        style={{
          gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`,
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isHighlighted =
              !!highlightedLocation && cell.label === highlightedLocation;
            return (
              <div
                key={`${r}-${c}`}
                className={getCellClasses(cell, isHighlighted)}
              >
                {cell.type === "CAR" && (
                  <Car className="w-4 h-4" />
                )}
                {cell.type === "DESTINATION" && (
                  <MapPin className="w-4 h-4" />
                )}
                {cell.label && cell.type !== "CAR" && cell.type !== "DESTINATION" && (
                  <span>{cell.label}</span>
                )}
              </div>
            );
          })
        )}
      </div>
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-map-location border border-map-location-border inline-block" /> Location</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-map-road inline-block" /> Road</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-map-car inline-block" /> Car</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-map-destination inline-block" /> Destination</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-map-path inline-block" /> Path</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-map-blocked inline-block" /> Blocked</span>
      </div>
    </div>
  );
};

export default MapGrid;

/**
 * ===== GRID MAP MODULE =====
 * Handles the 2D grid representation of the map.
 * Converts graph data into a visual grid with cell types.
 */

import { LOCATIONS, type LocationInfo } from "./graph";

// --- Cell Types ---
export type CellType =
  | "EMPTY"
  | "ROAD"
  | "LOCATION"
  | "CAR"
  | "DESTINATION"
  | "PATH"
  | "BLOCKED";

export interface Cell {
  type: CellType;
  label?: string; // Location letter (A-G)
}

/** Grid dimensions */
export const GRID_ROWS = 9;
export const GRID_COLS = 9;

/** Create an empty grid filled with EMPTY cells */
export function createEmptyGrid(): Cell[][] {
  const grid: Cell[][] = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < GRID_COLS; c++) {
      row.push({ type: "EMPTY" });
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Edges that should use vertical-first routing to avoid
 * overlapping with other roads on the same row/column.
 */
const VERTICAL_FIRST_EDGES = new Set(["F-G"]);

/**
 * Get the cells between two locations for drawing roads.
 * Uses step-by-step movement (horizontal-first or vertical-first
 * depending on the edge to avoid overlaps).
 * Includes both endpoints only if includeEndpoints is true.
 */
export function getRoadCells(
  from: LocationInfo,
  to: LocationInfo,
  includeEndpoints = false
): { row: number; col: number }[] {
  // Always route in canonical (alphabetical) direction so both directions
  // produce the same intermediate cells — matching the drawn road exactly.
  const needsReverse = from.name > to.name;
  const canonFrom = needsReverse ? to : from;
  const canonTo = needsReverse ? from : to;

  const intermediate: { row: number; col: number }[] = [];

  let r = canonFrom.row;
  let c = canonFrom.col;

  const edgeKey = `${canonFrom.name}-${canonTo.name}`;
  const verticalFirst = VERTICAL_FIRST_EDGES.has(edgeKey);

  const moveHorizontal = () => {
    while (c !== canonTo.col) {
      c += c < canonTo.col ? 1 : -1;
      if (r !== canonTo.row || c !== canonTo.col) {
        intermediate.push({ row: r, col: c });
      }
    }
  };

  const moveVertical = () => {
    while (r !== canonTo.row) {
      r += r < canonTo.row ? 1 : -1;
      if (r !== canonTo.row || c !== canonTo.col) {
        intermediate.push({ row: r, col: c });
      }
    }
  };

  if (verticalFirst) {
    moveVertical();
    moveHorizontal();
  } else {
    moveHorizontal();
    moveVertical();
  }

  // Reverse intermediate cells if we swapped direction
  if (needsReverse) {
    intermediate.reverse();
  }

  const cells: { row: number; col: number }[] = [];
  if (includeEndpoints) cells.push({ row: from.row, col: from.col });
  cells.push(...intermediate);
  if (includeEndpoints) cells.push({ row: to.row, col: to.col });
  return cells;
}

/**
 * Convert a BFS node path (e.g. ["A","C","F"]) into a full grid cell path
 * that includes every road cell between consecutive locations.
 */
export function expandPathToCells(
  nodePath: string[]
): { row: number; col: number }[] {
  if (nodePath.length === 0) return [];
  const fullPath: { row: number; col: number }[] = [];
  
  // Add the first location
  const firstLoc = LOCATIONS[nodePath[0]];
  fullPath.push({ row: firstLoc.row, col: firstLoc.col });

  for (let i = 0; i < nodePath.length - 1; i++) {
    const from = LOCATIONS[nodePath[i]];
    const to = LOCATIONS[nodePath[i + 1]];
    // Get road cells without endpoints (we handle them ourselves)
    const roadCells = getRoadCells(from, to);
    for (const cell of roadCells) {
      fullPath.push(cell);
    }
    // Add the destination location
    fullPath.push({ row: to.row, col: to.col });
  }

  return fullPath;
}

/**
 * Build the full grid with locations, roads, and state overlays.
 */
export function buildGrid(
  edges: [string, string][],
  blockedEdges: [string, string][],
  carLocation: string | null,
  destination: string | null,
  pathLocations: string[],
  highlightedLocation: string | null
): Cell[][] {
  const grid = createEmptyGrid();

  // Track which edges are blocked
  const isBlocked = (a: string, b: string) =>
    blockedEdges.some(
      ([x, y]) => (x === a && y === b) || (x === b && y === a)
    );

  // Draw roads between connected locations
  for (const [a, b] of edges) {
    const from = LOCATIONS[a];
    const to = LOCATIONS[b];
    const roadCells = getRoadCells(from, to);
    const blocked = isBlocked(a, b);

    for (const cell of roadCells) {
      if (grid[cell.row][cell.col].type === "EMPTY") {
        grid[cell.row][cell.col] = {
          type: blocked ? "BLOCKED" : "ROAD",
        };
      }
    }
  }

  // Draw blocked roads that were removed from edges
  for (const [a, b] of blockedEdges) {
    const from = LOCATIONS[a];
    const to = LOCATIONS[b];
    const roadCells = getRoadCells(from, to);
    for (const cell of roadCells) {
      if (
        grid[cell.row][cell.col].type === "EMPTY" ||
        grid[cell.row][cell.col].type === "ROAD"
      ) {
        grid[cell.row][cell.col] = { type: "BLOCKED" };
      }
    }
  }

  // Highlight path cells
  if (pathLocations.length > 1) {
    for (let i = 0; i < pathLocations.length - 1; i++) {
      const from = LOCATIONS[pathLocations[i]];
      const to = LOCATIONS[pathLocations[i + 1]];
      const roadCells = getRoadCells(from, to);
      for (const cell of roadCells) {
        grid[cell.row][cell.col] = { type: "PATH" };
      }
    }
  }

  // Place locations on grid
  for (const [name, loc] of Object.entries(LOCATIONS)) {
    let type: CellType = "LOCATION";
    if (carLocation === name) type = "CAR";
    else if (destination === name) type = "DESTINATION";
    else if (pathLocations.includes(name)) type = "PATH";

    grid[loc.row][loc.col] = { type, label: name };
  }

  // Override car and destination on path
  if (carLocation) {
    const loc = LOCATIONS[carLocation];
    grid[loc.row][loc.col] = { type: "CAR", label: carLocation };
  }
  if (destination) {
    const loc = LOCATIONS[destination];
    grid[loc.row][loc.col] = { type: "DESTINATION", label: destination };
  }

  // Highlight searched location
  if (highlightedLocation && LOCATIONS[highlightedLocation]) {
    const loc = LOCATIONS[highlightedLocation];
    const currentCell = grid[loc.row][loc.col];
    if (currentCell.type === "LOCATION") {
      // We'll handle highlight styling in the component
    }
  }

  return grid;
}

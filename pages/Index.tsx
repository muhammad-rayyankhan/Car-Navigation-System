/**
 * ===== CONTROLLER (Index Page) =====
 * Connects UI controls with graph logic and grid map.
 * Manages all application state.
 */

import { useState, useCallback, useRef, useMemo } from "react";
import {
  DEFAULT_EDGES,
  buildAdjacencyList,
  bfs,
  blockRoad,
  unblockRoad,
  LOCATIONS,
  LOCATION_NAMES,
} from "@/lib/graph";
import { buildLocationBST, charCodeToName } from "@/lib/bst";
import { buildGrid, expandPathToCells, type CellType, GRID_ROWS, GRID_COLS } from "@/lib/gridMap";
import MapGrid from "@/components/MapGrid";
import ControlPanel from "@/components/ControlPanel";
import ConsolePanel from "@/components/ConsolePanel";


const Index = () => {
  // --- State ---
  const [edges, setEdges] = useState<[string, string][]>([...DEFAULT_EDGES]);
  const [blockedEdges, setBlockedEdges] = useState<[string, string][]>([]);
  const [carLocation, setCarLocation] = useState<string | null>(null);
  const [carCell, setCarCell] = useState<{ row: number; col: number } | null>(null);
  const [destination, setDestination] = useState<string | null>(null);
  const [path, setPath] = useState<string[]>([]);
  const [highlightedLocation, setHighlightedLocation] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  // Build BST from location names
  const locationBST = useMemo(() => buildLocationBST(LOCATION_NAMES), []);

  /** Helper to append logs */
  const addLog = useCallback((...msgs: string[]) => {
    setConsoleLogs((prev) => [...prev, ...msgs]);
  }, []);

  // Build the grid from current state, then overlay carCell if animating
  const grid = buildGrid(edges, blockedEdges, isAnimating ? null : carLocation, destination, path, highlightedLocation);

  // During animation, overlay the car on its current cell
  if (isAnimating && carCell) {
    const prev = grid[carCell.row][carCell.col];
    grid[carCell.row][carCell.col] = { type: "CAR" as CellType, label: prev.label };
  }

  // --- Handlers ---

  /** Set the car's starting location using BST search */
  const handleSetStart = useCallback((name: string) => {
    const charCode = name.charCodeAt(0);
    const result = locationBST.search(charCode);
    addLog(...result.logs);
    if (result.found) {
      const loc = charCodeToName(charCode);
      if (LOCATIONS[loc]) {
        setCarLocation(loc);
        setCarCell(null);
        setPath([]);
        setHighlightedLocation(loc);
        setTimeout(() => setHighlightedLocation(null), 3000);
        addLog(`[CAR] Car placed at location ${loc}`);
        
      }
    } else {
      
    }
  }, [addLog, locationBST]);

  /** Set the destination using BST search */
  const handleSetDestination = useCallback((name: string) => {
    const charCode = name.charCodeAt(0);
    const result = locationBST.search(charCode);
    addLog(...result.logs);
    if (result.found) {
      const loc = charCodeToName(charCode);
      if (LOCATIONS[loc]) {
        setDestination(loc);
        setPath([]);
        setHighlightedLocation(loc);
        setTimeout(() => setHighlightedLocation(null), 3000);
        addLog(`[DEST] Destination set to location ${loc}`);
        
      }
    } else {
      
    }
  }, [addLog, locationBST]);


  /** Find shortest route using BFS */
  const handleFindRoute = useCallback(() => {
    if (!carLocation) {
      addLog(`[ERROR] Cannot find route — no start location set`);
      
      return;
    }
    if (!destination) {
      addLog(`[ERROR] Cannot find route — no destination set`);
      
      return;
    }
    addLog(`[ROUTE] Calculating shortest route from ${carLocation} to ${destination}...`);
    const adj = buildAdjacencyList(edges);
    const { path: resultPath, logs: bfsLogs } = bfs(adj, carLocation, destination);
    addLog(...bfsLogs);
    if (resultPath.length === 0) {
      
      setPath([]);
    } else {
      setPath(resultPath);
      
    }
  }, [carLocation, destination, edges, addLog]);

  /** Animate car moving along the path cell by cell */
  const handleStartNavigation = useCallback(() => {
    if (path.length < 2) {
      
      return;
    }
    const fullGridPath = expandPathToCells(path);
    if (fullGridPath.length === 0) return;

    addLog(`[NAV] Starting navigation: ${path.join(" → ")} (${fullGridPath.length} cells)`);
    setIsAnimating(true);
    let step = 0;

    const moveNext = () => {
      if (step < fullGridPath.length) {
        setCarCell(fullGridPath[step]);
        step++;
        animationRef.current = setTimeout(moveNext, 350);
      } else {
        setCarLocation(path[path.length - 1]);
        setCarCell(null);
        setIsAnimating(false);
        addLog(`[NAV] ✓ Navigation complete — arrived at ${path[path.length - 1]}`);
        
      }
    };

    moveNext();
  }, [path, addLog]);

  /** Block a road between two locations */
  const handleBlockRoad = useCallback(
    (a: string, b: string) => {
      if (a === b) {
        
        return;
      }
      const newEdges = blockRoad(edges, a, b);
      if (newEdges.length === edges.length) {
        
        return;
      }
      setEdges(newEdges);
      setBlockedEdges((prev) => [...prev, [a, b]]);
      setPath([]);
      addLog(`[ROAD] Road ${a}↔${b} blocked`);
      
    },
    [edges, addLog]
  );

  /** Unblock a road */
  const handleUnblockRoad = useCallback(
    (a: string, b: string) => {
      const newEdges = unblockRoad(edges, a, b);
      if (newEdges.length === edges.length) {
        
        return;
      }
      setEdges(newEdges);
      setBlockedEdges((prev) =>
        prev.filter(([x, y]) => !(x === a && y === b) && !(x === b && y === a))
      );
      setPath([]);
      addLog(`[ROAD] Road ${a}↔${b} unblocked`);
      
    },
    [edges, addLog]
  );

  /** Reset everything to initial state */
  const handleReset = useCallback(() => {
    if (animationRef.current) clearTimeout(animationRef.current);
    setEdges([...DEFAULT_EDGES]);
    setBlockedEdges([]);
    setCarLocation(null);
    setCarCell(null);
    setDestination(null);
    setPath([]);
    setHighlightedLocation(null);
    setIsAnimating(false);
    setConsoleLogs([]);
    
  }, []);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      {/* Header */}
      <header className="max-w-5xl mx-auto mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-foreground font-mono">
          🚗 Car Navigation System
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          BFS Shortest Path — Data Structures Project
        </p>
      </header>

      {/* Main Layout: Control Panel (left) + Map (center) + Console (right) */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[280px_1fr_280px] gap-6">
        <ControlPanel
          onSetStart={handleSetStart}
          onSetDestination={handleSetDestination}
          onFindRoute={handleFindRoute}
          onStartNavigation={handleStartNavigation}
          onBlockRoad={handleBlockRoad}
          onUnblockRoad={handleUnblockRoad}
          onReset={handleReset}
          isAnimating={isAnimating}
          hasRoute={path.length >= 2}
        />
        <div className="flex flex-col gap-4">
          <MapGrid grid={grid} highlightedLocation={highlightedLocation} />
          {/* Route Info */}
          {path.length > 0 && (
            <div className="p-3 bg-card border rounded-lg">
              <p className="text-sm font-mono text-muted-foreground">
                <span className="font-semibold text-foreground">Route: </span>
                {path.join(" → ")}
                <span className="ml-2 text-xs">({path.length - 1} steps)</span>
              </p>
            </div>
          )}
        </div>
        <ConsolePanel logs={consoleLogs} />
      </div>
    </div>
  );
};

export default Index;

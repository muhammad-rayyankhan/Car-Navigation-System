/**
 * ===== GRAPH MODULE =====
 * Handles the graph data structure (adjacency list)
 * and BFS shortest path algorithm.
 */

// --- Location Module ---
// Defines all locations and their grid coordinates

export interface LocationInfo {
  name: string;
  row: number;
  col: number;
}

/** Fixed map locations with their grid positions */
export const LOCATIONS: Record<string, LocationInfo> = {
  A: { name: "A", row: 1, col: 4 },
  B: { name: "B", row: 3, col: 2 },
  C: { name: "C", row: 3, col: 6 },
  D: { name: "D", row: 5, col: 1 },
  E: { name: "E", row: 5, col: 4 },
  F: { name: "F", row: 5, col: 8 },
  G: { name: "G", row: 8, col: 4 },
};

/** All location names */
export const LOCATION_NAMES = Object.keys(LOCATIONS);

// --- Graph Module ---
// Adjacency list representation of the road network

export type AdjacencyList = Record<string, string[]>;

/** Default connections between locations */
export const DEFAULT_EDGES: [string, string][] = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "F"],
  ["E", "F"],
  ["E", "G"],
  ["F", "G"],
];

/** Build adjacency list from edge list (undirected graph) */
export function buildAdjacencyList(edges: [string, string][]): AdjacencyList {
  const adj: AdjacencyList = {};
  // Initialize all locations with empty arrays
  for (const name of LOCATION_NAMES) {
    adj[name] = [];
  }
  // Add edges in both directions (undirected)
  for (const [a, b] of edges) {
    if (!adj[a].includes(b)) adj[a].push(b);
    if (!adj[b].includes(a)) adj[b].push(a);
  }
  return adj;
}

// --- Road Control Module ---
// Block and unblock roads by modifying the edge list

/** Remove an edge (block a road) */
export function blockRoad(
  edges: [string, string][],
  a: string,
  b: string
): [string, string][] {
  return edges.filter(
    ([x, y]) => !(x === a && y === b) && !(x === b && y === a)
  );
}

/** Add an edge back (unblock a road) */
export function unblockRoad(
  edges: [string, string][],
  a: string,
  b: string
): [string, string][] {
  // Check if edge already exists
  const exists = edges.some(
    ([x, y]) => (x === a && y === b) || (x === b && y === a)
  );
  if (exists) return edges;
  // Check both are valid default edges
  const isDefault = DEFAULT_EDGES.some(
    ([x, y]) => (x === a && y === b) || (x === b && y === a)
  );
  if (!isDefault) return edges;
  return [...edges, [a, b]];
}

// --- BFS Route Module ---
// Implements Breadth-First Search to find shortest path

/**
 * BFS: Find shortest path from start to end.
 * Adapted from C++ BFS algorithm using:
 *   - Queue for level-order traversal
 *   - Visited array with states: 0 = unvisited, 1 = in queue, 2 = processed
 *   - Distances array storing path strings (e.g. "A-C-F")
 * Returns array of location names, or empty array if no path found.
 */
export interface BfsResult {
  path: string[];
  logs: string[];
}

export function bfs(
  adj: AdjacencyList,
  start: string,
  end: string
): BfsResult {
  const logs: string[] = [];
  logs.push(`[BFS] Starting BFS from ${start} to ${end}`);
  logs.push(`[BFS] Initializing queue with [${start}]`);

  if (start === end) {
    logs.push(`[BFS] Start equals destination. Done.`);
    return { path: [start], logs };
  }

  const allNodes = Object.keys(adj);
  const queue: string[] = [];
  queue.push(start);

  const visited: Record<string, number> = {};
  for (const node of allNodes) {
    visited[node] = 0;
  }

  const distances: Record<string, string> = {};
  distances[start] = start;

  let traversal = "";

  while (queue.length > 0) {
    const current = queue.shift()!;
    visited[current] = 2;
    traversal = traversal + " " + current;
    logs.push(`[BFS] Dequeued ${current} — marked as processed`);

    const neighbours = adj[current] || [];
    logs.push(`[BFS] Neighbours of ${current}: [${neighbours.join(", ")}]`);

    for (let i = 0; i < neighbours.length; i++) {
      const neighbour = neighbours[i];

      if (!visited[neighbour]) {
        queue.push(neighbour);
        visited[neighbour] = 1;
        distances[neighbour] = distances[current] + "-" + neighbour;
        logs.push(`[BFS] -> Visiting ${neighbour}, path: ${distances[neighbour]}, distance: ${Math.ceil(distances[neighbour].length / 2)} units`);

        if (neighbour === end) {
          const path = distances[neighbour].split("-");
          logs.push(`[BFS]  Destination found! Path: ${path.join(" -> ")}`);
          logs.push(`[BFS] Traversal order:${traversal}`);
          return { path, logs };
        }
      } else {
        logs.push(`[BFS]  -> Skipping ${neighbour} (already visited)`);
      }
    }
  }

  logs.push(`[BFS] No path found from ${start} to ${end}`);
  logs.push(`[BFS] Traversal order:${traversal}`);
  return { path: [], logs };
}

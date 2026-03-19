import { MALL_DATA, Node, Edge } from '../data/mallData';

export function findPath(startNodeId: string, endNodeId: string): string[] {
  const nodes = MALL_DATA.nodes;
  const edges = MALL_DATA.edges;

  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const queue: string[] = [];

  nodes.forEach(node => {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    queue.push(node.id);
  });

  distances[startNodeId] = 0;

  while (queue.length > 0) {
    queue.sort((a, b) => distances[a] - distances[b]);
    const u = queue.shift()!;

    if (u === endNodeId) break;
    if (distances[u] === Infinity) break;

    const neighbors = edges.filter(e => e.from === u || e.to === u);
    neighbors.forEach(edge => {
      const v = edge.from === u ? edge.to : edge.from;
      if (!queue.includes(v)) return;

      const alt = distances[u] + edge.weight;
      if (alt < distances[v]) {
        distances[v] = alt;
        previous[v] = u;
      }
    });
  }

  const path: string[] = [];
  let curr: string | null = endNodeId;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  return path[0] === startNodeId ? path : [];
}

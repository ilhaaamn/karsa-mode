type Link = { id: string; from: string; to: string };
export type Direction = "Upstream" | "Downstream";

// Only the active graph's relationships participate. Include cycle-closing
// edges even when their destination has already been visited.
export function reachable(edges: Link[], start: string, direction: Direction) {
  const reverse = direction === "Upstream";
  const adjacency = new Map<string, Link[]>();
  for (const edge of edges) {
    const key = reverse ? edge.to : edge.from;
    const list = adjacency.get(key) ?? [];
    list.push(edge);
    adjacency.set(key, list);
  }
  const nodes = new Set([start]),
    links = new Set<string>();
  for (const node of nodes) {
    for (const edge of adjacency.get(node) ?? []) {
      links.add(edge.id);
      nodes.add(reverse ? edge.from : edge.to);
    }
  }
  return { nodes, links };
}

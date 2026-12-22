import { scopeThreadRef, scopedThreadKey } from "@t3tools/client-runtime/environment";
import type { EnvironmentThreadShell as Thread } from "@t3tools/client-runtime/state/models";
import { threadForkTree } from "@t3tools/client-runtime/state/thread-groups";

const keyOf = (t: Thread) => scopedThreadKey(scopeThreadRef(t.environmentId, t.id));

export interface ForkBranch {
  readonly parentKey: string | undefined;
  readonly depth: number;
  /** The group and first-level connectors that pass behind this row. */
  readonly groupContinues: boolean;
  readonly parentContinues: boolean;
  readonly last: boolean;
}

/** Use the shelf's order for roots and siblings, keeping each fork beside its source. */
export function layoutGroupForks(threads: readonly Thread[], branches: Map<string, ForkBranch>) {
  if (!threads.some((t) => t.lineage.relationshipToParent === "fork")) return threads;
  const { roots, children } = threadForkTree(threads);
  if (children.size === 0) return threads;

  const stack: (ForkBranch & { thread: Thread })[] = roots
    .map((thread, i) => ({
      thread,
      parentKey: undefined,
      depth: 0,
      groupContinues: false,
      parentContinues: false,
      last: !thread.group || roots[i + 1]?.group?.id !== thread.group.id,
    }))
    .reverse();
  const rows: typeof stack = [];
  while (stack.length) {
    const row = stack.pop()!;
    const forks = children.get(row.thread);
    // Deeper forks share the second indent, but Left still finds their actual parent.
    const capped = row.depth === 2;
    rows.push(capped && forks ? { ...row, last: false } : row);
    if (!forks) continue;
    for (let i = forks.length - 1; i >= 0; i--) {
      stack.push({
        thread: forks[i]!,
        parentKey: keyOf(row.thread),
        depth: Math.min(row.depth + 1, 2),
        groupContinues: row.depth === 0 ? !row.last : row.groupContinues,
        parentContinues: row.depth === 1 ? !row.last : row.parentContinues,
        last: i === forks.length - 1 && (!capped || row.last),
      });
    }
  }
  // A malformed cycle has no root. Never lose the missing rows.
  if (rows.length !== threads.length) return threads;
  for (const row of rows) {
    if (row.parentKey || children.has(row.thread)) branches.set(keyOf(row.thread), row);
  }
  return rows.map((row) => row.thread);
}

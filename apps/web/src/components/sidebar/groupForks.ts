import { scopeThreadRef, scopedThreadKey } from "@t3tools/client-runtime/environment";
import type { EnvironmentThreadShell as Thread } from "@t3tools/client-runtime/state/models";
import { threadGroups } from "@t3tools/client-runtime/state/thread-groups";

const keyOf = (t: Thread) => scopedThreadKey(scopeThreadRef(t.environmentId, t.id));

export interface ForkBranch {
  readonly parentKey: string | undefined;
  readonly depth: number;
  /** The group and first-level connectors that pass behind this row. */
  readonly groupContinues: boolean;
  readonly parentContinues: boolean;
  readonly last: boolean;
}

/** Reorder only the slots of a group on this shelf, keeping upstream's root and sibling order. */
export function layoutGroupForks(threads: readonly Thread[], branches: Map<string, ForkBranch>) {
  if (!threads.some((t) => t.group && t.lineage.relationshipToParent === "fork")) return threads;
  const slots = new Map<Thread, Thread>();
  for (const members of threadGroups(threads).values()) {
    if (members.length < 2) continue;
    const byKey = new Map(members.map((t) => [keyOf(t), t]));
    const children = new Map<Thread, Thread[]>();
    const roots: Thread[] = [];
    for (const thread of members) {
      const source =
        thread.forkedFrom?.type === "run"
          ? thread.forkedFrom.threadId
          : thread.lineage.parentThreadId;
      const parent =
        thread.lineage.relationshipToParent === "fork" && source !== null
          ? byKey.get(scopedThreadKey(scopeThreadRef(thread.environmentId, source)))
          : undefined;
      if (!parent) roots.push(thread);
      else {
        const siblings = children.get(parent);
        if (siblings) siblings.push(thread);
        else children.set(parent, [thread]);
      }
    }
    if (children.size === 0) continue;

    const stack: (ForkBranch & { thread: Thread })[] = roots
      .map((thread, i) => ({
        thread,
        parentKey: undefined,
        depth: 0,
        groupContinues: false,
        parentContinues: false,
        last: i === roots.length - 1,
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
    // Cyclic lineage has no root. Keep the original group intact in that case.
    if (rows.length !== members.length) continue;
    rows.forEach((row, i) => {
      slots.set(members[i]!, row.thread);
      branches.set(keyOf(row.thread), row);
    });
  }
  return slots.size ? threads.map((t) => slots.get(t) ?? t) : threads;
}

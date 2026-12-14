/* oxlint-disable t3code/no-untranslated-copy -- anthonyyu-modal/t3code's own copy stays English (FORK.md) */

import { DEFAULT_DISABLED_MCP_APP_SERVERS } from "@t3tools/contracts/settings";

export const disabledMcpApps = {
  title: "Disabled MCP apps",
  description:
    "Hide embedded apps in existing and new chats on this device. Separate server names with commas. Remove a name to show its apps again. Tool calls and results stay available.",
  placeholder: "None",
  notice: (server: string) => `Embedded app disabled for ${server}`,
};

/** A null list means the view cannot load apps, including while preferences hydrate. */
export function shouldShowMcpApp(
  server: string,
  disabledServers: ReadonlyArray<string> | null = DEFAULT_DISABLED_MCP_APP_SERVERS,
): boolean {
  return disabledServers !== null && !disabledServers.includes(server);
}

export function parseMcpAppServerList(value: string): string[] {
  const names = value.split(",").map((name) => name.trim());
  return [...new Set(names.filter(Boolean))];
}

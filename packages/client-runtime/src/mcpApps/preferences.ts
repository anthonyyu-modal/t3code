/* oxlint-disable t3code/no-untranslated-copy -- anthonyyu-modal/t3code's own copy stays English (FORK.md) */

export const disabledMcpApps = {
  title: "Disabled MCP apps",
  description:
    "Enter server names separated by commas to stop their embedded apps from loading on this device. Agents can still use their tools.",
  placeholder: "None",
  notice: (server: string) => `Embedded app disabled for ${server}`,
};

export function parseMcpAppServerList(value: string): string[] {
  const names = value.split(",").map((name) => name.trim());
  return [...new Set(names.filter(Boolean))];
}

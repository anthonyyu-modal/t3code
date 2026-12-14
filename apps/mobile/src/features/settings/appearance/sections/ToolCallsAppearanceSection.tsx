import { msg, T, useGT, useMessages, type Msg } from "gt-react-native";
import { useAtomValue } from "@effect/atom-react";
import {
  DEFAULT_DISABLED_MCP_APP_SERVERS,
  type ToolCallVisibility,
} from "@t3tools/contracts/settings";
import {
  disabledMcpApps,
  parseMcpAppServerList,
} from "@t3tools/client-runtime/mcp-apps/preferences";
import { AsyncResult } from "effect/reactivity";
import { View } from "react-native";

import { AppText as Text, AppTextInput } from "../../../../components/ui/AppText";
import { ListChoiceRow } from "../../../../components/ui/ListChoiceRow";
import { mobilePreferencesAtom, saveMobilePreferences } from "../../../../state/preferences";
import { useAtomCommand } from "../../../../state/use-atom-command";
import { SettingsSection } from "../../components/SettingsSection";

const TOOL_CALL_VISIBILITY_OPTIONS: ReadonlyArray<{
  readonly value: ToolCallVisibility;
  readonly label: string | Msg;
}> = [
  { value: "showAll", label: msg("Show all") },
  { value: "hideSuccessful", label: msg("Hide successful") },
  { value: "hideAll", label: msg("Hide all") },
  { value: "zen", label: msg({ context: "tool call visibility: only final answers" })`Zen` },
];

export function ToolCallsAppearanceSection() {
  const gt = useGT();
  const m = useMessages();
  const savePreferences = useAtomCommand(saveMobilePreferences);
  const preferences = useAtomValue(mobilePreferencesAtom);
  const selected = AsyncResult.isSuccess(preferences)
    ? (preferences.value.toolCallVisibility ?? "showAll")
    : null;
  const disabledServers = AsyncResult.isSuccess(preferences)
    ? (preferences.value.disabledMcpAppServers ?? DEFAULT_DISABLED_MCP_APP_SERVERS).join(", ")
    : null;

  return (
    <View className="gap-3">
      <SettingsSection title={gt`Tool calls in chat`}>
        {TOOL_CALL_VISIBILITY_OPTIONS.map((option, index) => (
          <ListChoiceRow
            key={option.value}
            label={m(option.label)}
            selected={selected === option.value}
            separated={index > 0}
            disabled={selected === null}
            onPress={() => {
              void savePreferences({ toolCallVisibility: option.value });
            }}
          />
        ))}
      </SettingsSection>
      <Text className="px-2 text-sm text-foreground-muted">
        <T>
          Hide the commands, edits, and searches agents run. Hide successful keeps failures. Zen
          shows only final answers. Approvals, questions, and errors always show.
        </T>
      </Text>
      <SettingsSection title={disabledMcpApps.title}>
        <AppTextInput
          key={disabledServers}
          accessibilityLabel={disabledMcpApps.title}
          defaultValue={disabledServers ?? ""}
          editable={disabledServers !== null}
          placeholder={disabledMcpApps.placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          className="min-h-12 px-4 py-3 text-base text-foreground"
          onEndEditing={({ nativeEvent }) => {
            const servers = parseMcpAppServerList(nativeEvent.text);
            if (servers.join(", ") !== disabledServers) {
              void savePreferences({ disabledMcpAppServers: servers });
            }
          }}
        />
      </SettingsSection>
      <Text className="px-2 text-sm text-foreground-muted">{disabledMcpApps.description}</Text>
    </View>
  );
}

import { expect, it, onTestFinished, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import "~/index.css";
import { render } from "../../../test/render";
import { readBrowserClientSettings } from "../../clientPersistenceStorage";
import { __setClientSettingsForTests, getClientSettings } from "../../hooks/useSettings";
import { ChatSettingsPanel } from "./SettingsPanels";
import { SettingsScopeProvider } from "./SettingsScopeContext";

it("saves distinct MCP app server names on this device and lets the user clear them", async () => {
  const previous = getClientSettings();
  __setClientSettingsForTests({ ...previous, disabledMcpAppServers: [] });
  onTestFinished(() => __setClientSettingsForTests(previous));
  await using screen = await render(
    <SettingsScopeProvider search={{}} onChange={() => {}}>
      <ChatSettingsPanel />
    </SettingsScopeProvider>,
  );
  const field = screen.getByRole("textbox", { name: "Disabled MCP apps" });
  await userEvent.type(field, "plain, ,weather, plain{Enter}");
  await expect.element(field).toHaveValue("plain, weather");
  await vi.waitFor(() =>
    expect(readBrowserClientSettings()?.disabledMcpAppServers).toEqual(["plain", "weather"]),
  );
  await userEvent.click(screen.getByRole("button", { name: "Enable all MCP apps" }));
  await expect.element(field).toHaveValue("");
  await vi.waitFor(() => expect(readBrowserClientSettings()?.disabledMcpAppServers).toEqual([]));
});

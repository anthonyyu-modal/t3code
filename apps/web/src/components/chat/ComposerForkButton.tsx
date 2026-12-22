/* oxlint-disable t3code/no-untranslated-copy -- anthonyyu-modal/t3code's own copy stays English (FORK.md) */
import { GitForkIcon } from "lucide-react";
import { memo, useState } from "react";

import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import { ComposerControl, ComposerControlIcon } from "./ComposerControl";

export const ComposerForkButton = memo(function ComposerForkButton(props: {
  readonly disabledReason: string | null;
  readonly onFork: () => Promise<void>;
}) {
  const [forking, setForking] = useState(false);
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        <ComposerControl
          type="button"
          size="sm"
          data-testid="composer-fork-button"
          aria-label="Fork chat"
          disabled={forking || props.disabledReason !== null}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            setForking(true);
            void props.onFork().finally(() => setForking(false));
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <ComposerControlIcon
            icon={GitForkIcon}
            size="sm"
            className={forking ? "motion-safe:animate-pulse" : undefined}
          />
          <span data-composer-control-label className="@max-[460px]/composer-surface:hidden">
            Fork chat
          </span>
        </ComposerControl>
      </TooltipTrigger>
      <TooltipPopup side="top">
        {props.disabledReason ?? (
          <>
            <div>Continue from the last response in a new thread.</div>
            <div className="text-muted-foreground">Click to fork, or use /fork</div>
          </>
        )}
      </TooltipPopup>
    </Tooltip>
  );
});

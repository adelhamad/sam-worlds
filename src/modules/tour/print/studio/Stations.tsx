// The stops of a workbench: Design, Check, Print…
import type { IconName } from "../../../../content/iconNames";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import type { Station } from "./tools";

const ICON: Record<Station, IconName> = { design: "pencil", check: "lens", print: "printer", save: "cube", ask: "robot" };

interface StationsProps {
  all: readonly Station[];
  at: Station;
  amber: number;
  locked?: Station | null;
  onGo: (station: Station) => void;
}

export function Stations({ all, at, amber, locked = null, onGo }: StationsProps) {
  return (
    <nav className="pl-st-nav" style={{ "--n": all.length } as React.CSSProperties}>
      {all.map((station) => (
        <button
          key={station} type="button" className={`pl-st-stop ${station === at ? "is-on" : ""} ${station === locked ? "is-locked" : ""}`} aria-current={station === at ? "step" : undefined}
          onClick={() => onGo(station)} data-testid={`go-${station}`}
        >
          <Icon name={station === locked ? "lock" : ICON[station]} size={28} />
          <span>{STUDIO.stations[station]}</span>
          {station === "check" && amber > 0 && <i className="pl-st-dot" aria-hidden="true">{amber}</i>}
        </button>
      ))}
    </nav>
  );
}

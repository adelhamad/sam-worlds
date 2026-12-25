// TEMP bench of the design puzzles (deleted before hand-over)
import { createRoot } from "react-dom/client";
import { Helper, type HelperMood } from "../art2d/Helper";
import "../../../../ui/tour/tour-base.css";

export function helpers() {
  document.body.innerHTML = '<div id="b" class="tour" style="display:grid;grid-template-columns:repeat(4,1fr);background:#0a1730;gap:20px;padding:20px"></div>';
  const moods: HelperMood[] = ["idle", "listen", "think", "build", "proud", "puzzled", "happy"];
  createRoot(document.getElementById("b")!).render(<>{moods.map((m) => <div key={m}><Helper mood={m} size={220} />{m}</div>)}<Helper size={56} mood="proud" /></>);
}

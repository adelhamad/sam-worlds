// DEV-only bench (route /tour/lab/notify): the notification pictures at their
// real size. scripts/build-notify-art.mjs photographs each [data-note] box into
// public/notify/. Drawings: notifyScenes.tsx; feelings: engine/notify/feelings.ts.
import { useLayoutEffect, type CSSProperties } from "react";
import { FEELINGS, noteIcon, noteScene, NOTE_BADGE, type Feeling } from "../../../engine/notify/feelings";
import { Pogo, type PogoMood } from "../../../ui/tour/Pogo";
import { BadgeArt, IconBack, IconFront, SceneBack, SceneFront } from "./notifyScenes";

/** How Pogo looks for each feeling, and where he stands: [left, top, size] in px. */
const LOOK: Record<Feeling, { mood: PogoMood; icon: [number, number, number]; scene: [number, number, number] }> = {
  waiting: { mood: "hopeful", icon: [-56, -50, 304], scene: [221, 40, 278] },
  teary: { mood: "teary", icon: [-56, -46, 304], scene: [221, 40, 278] },
  crying: { mood: "crying", icon: [-29, -34, 250], scene: [214, 26, 292] },
  window: { mood: "longing", icon: [-54, -38, 296], scene: [228, 46, 264] },
  joy: { mood: "cheer", icon: [-39, -36, 270], scene: [221, 36, 278] },
};

const box = (width: number, height: number, radius = 0): CSSProperties => ({
  position: "relative", overflow: "hidden", width, height, borderRadius: radius, flex: "none",
});
const at = ([left, top]: [number, number, number]): CSSProperties => ({ position: "absolute", left, top, lineHeight: 0 });

export default function NotifyLab() {
  // The page behind the boxes must be clear: the pictures have round corners.
  useLayoutEffect(() => {
    const style = document.createElement("style");
    style.textContent = `html, body, #root { background: transparent !important; }
      .pogo.pogo-cheer .pg-arm-l { transform: rotate(163deg); } .pogo.pogo-cheer .pg-arm-r { transform: rotate(-163deg); }`;
    document.head.append(style);
    return () => style.remove();
  }, []);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, padding: 16 }}>
      {FEELINGS.map((feeling) => (
        <div key={feeling} data-note={noteIcon(feeling)} style={box(192, 192, 42)}>
          <IconBack feeling={feeling} />
          <span style={at(LOOK[feeling].icon)}><Pogo mood={LOOK[feeling].mood} size={LOOK[feeling].icon[2]} still /></span>
          <IconFront feeling={feeling} />
        </div>
      ))}
      <div data-note={NOTE_BADGE} style={box(96, 96)}><BadgeArt /></div>
      {FEELINGS.map((feeling) => (
        <div key={feeling} data-note={noteScene(feeling)} style={box(720, 360)}>
          <SceneBack feeling={feeling} />
          <span style={at(LOOK[feeling].scene)}><Pogo mood={LOOK[feeling].mood} size={LOOK[feeling].scene[2]} still /></span>
          <SceneFront feeling={feeling} />
        </div>
      ))}
    </div>
  );
}

// DEV-only sound board (route /tour/lab/sound): a button for every sound, grouped,
// plus "Measure all", which renders each one offline and prints a table
// (also on window.__soundReport for headless checks).
import { useState, type CSSProperties } from "react";
import { startAmbience, stopAmbience, buildBed } from "../../../engine/feedback/ambience";
import { audioCtx, playPitch, sfx, unlockAudio } from "../../../engine/feedback/audio";
import { fossilSfx } from "../../../engine/feedback/fossilSfx";
import { startMusic, stopMusic } from "../../../engine/feedback/music";
import { pogoVoice } from "../../../engine/feedback/pogoVoice";
import { spySfx } from "../../../engine/feedback/spySfx";
import { measure, type Hit, type SoundReport } from "../../../engine/feedback/synth/measure";
import { tourSfx } from "../../../engine/feedback/tourSfx";

type Play = () => void;
type Group = [title: string, sounds: [name: string, play: Play][]];

const all = (set: Record<string, (n?: number) => void>, skip: string[] = []): [string, Play][] =>
  Object.keys(set).filter((name) => !skip.includes(name)).map((name) => [name, () => set[name]()]);
const steps = (name: string, play: (nth: number) => void, list: number[]): [string, Play][] =>
  list.map((nth) => [`${name} ${nth}`, () => play(nth)]);

const { chat, combo, dust, tick, ...tourPlain } = tourSfx;

const GROUPS: Group[] = [
  ["Fossil Hunters", [
    ...all(fossilSfx, ["snap", "stomp"]),
    ...steps("snap", fossilSfx.snap, [1, 2, 3, 4, 5, 6, 8]),
    ...steps("stomp", fossilSfx.stomp, [0, 1]),
  ]],
  ["Spy School", [
    ...all(spySfx, ["key", "reflect", "gem", "tiptoe"]),
    ...steps("key", spySfx.key, [0, 2, 4, 6]),
    ...steps("reflect", spySfx.reflect, [1, 2, 3, 4, 5, 6]),
    ...steps("gem", spySfx.gem, [1, 2, 3]),
    ...steps("tiptoe", spySfx.tiptoe, [0, 1, 2, 3]),
  ]],
  ["Chess, checkers, language, lessons", [
    ...all(tourPlain as Record<string, (n?: number) => void>),
    ["chat friend", () => chat(false)], ["chat mine", () => chat(true)],
    ["dust", () => dust()], ["dust small", () => dust(true)],
    ["tick", () => tick()], ["tock", () => tick(true)],
    ...steps("combo", combo, [1, 3, 6]),
  ]],
  ["Classic worlds", [...all(sfx), ["piano C", () => playPitch(523.25)]]],
  ["Pogo's voice", all(pogoVoice)],
];

const every = (gap: number, count: number, play: (i: number) => void): Hit[] =>
  Array.from({ length: count }, (_, i): Hit => [i * gap, () => play(i)]);

/** Worst cases: frantic tapping and everything at once. */
const STRESS: [string, Hit[]][] = [
  ["40 scoops in 1 s", every(0.025, 40, () => fossilSfx.scoop())],
  ["30 stomps in 1.5 s", every(0.05, 30, (i) => fossilSfx.stomp(i))],
  ["80 brush calls in 1.3 s", every(0.016, 80, () => fossilSfx.brush())],
  ["40 mirrors in 1 s", every(0.025, 40, (i) => spySfx.reflect(i % 7))],
  ["all fossil and spy at once", [[0, () => [...GROUPS[0][1], ...GROUPS[1][1]].forEach(([, play]) => play())]]],
  ["big moment: reveal, unlock, fanfare", [[0, () => { fossilSfx.reveal(); spySfx.unlock(); tourSfx.crown(); sfx.badge(); }]]],
];

async function measureAll(show: (rows: SoundReport[]) => void): Promise<SoundReport[]> {
  const rows: SoundReport[] = [];
  const add = async (name: string, hits: Hit[]) => {
    rows.push(await measure(name, hits));
    if (rows.length % 10 === 0) show([...rows]);
  };
  for (const [title, sounds] of GROUPS) for (const [name, play] of sounds) await add(`${title.split(/[ ,]/)[0]}: ${name}`, [[0, play]]);
  for (const [name, hits] of STRESS) await add(`Stress: ${name}`, hits);
  for (const kind of ["desert", "museum"] as const) {
    await add(`Bed: ${kind}`, [[0, () => { const ctx = audioCtx(); if (ctx) buildBed(ctx, kind); }]]);
  }
  show(rows);
  return rows;
}

const page: CSSProperties = { minHeight: "100vh", overflowY: "auto", padding: 16, background: "#0d1238", color: "#fff", fontFamily: "inherit" };
const board: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 8 };
const key: CSSProperties = { minHeight: 48, borderRadius: 12, border: "2px solid #16123a", background: "#ffe3a8", color: "#16123a", font: "inherit", fontWeight: 800, fontSize: 14 };
const cell: CSSProperties = { padding: "2px 10px", textAlign: "right" };

function Report({ rows }: { rows: SoundReport[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table data-testid="sound-report" style={{ fontSize: 13, borderCollapse: "collapse" }}>
        <thead><tr>{["Sound", "Peak", "Loud dB", "Seconds", "Start", "End", "Above 4 kHz"].map((h) => <th key={h} style={cell}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td style={{ ...cell, textAlign: "left" }}>{r.name}</td>
              <td style={cell}>{r.peak.toFixed(3)}</td><td style={cell}>{r.loud.toFixed(1)}</td><td style={cell}>{r.seconds.toFixed(2)}</td>
              <td style={cell}>{r.start.toFixed(4)}</td><td style={cell}>{r.end.toFixed(4)}</td><td style={cell}>{r.high.toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SoundLab() {
  const [rows, setRows] = useState<SoundReport[]>([]);
  const tap = (play: Play) => () => { unlockAudio(); play(); };
  const run = () => {
    void measureAll(setRows).then((done) => { (window as unknown as { __soundReport: SoundReport[] }).__soundReport = done; });
  };
  const beds: [string, Play][] = [
    ["desert bed", () => { startMusic(); startAmbience("desert"); }],
    ["museum bed", () => { startMusic(); startAmbience("museum"); }],
    ["bed off", stopAmbience],
    ["music off", stopMusic],
  ];
  return (
    <div style={page} data-testid="sound-lab">
      <h1 style={{ margin: "0 0 8px", fontSize: 22 }}>Sound lab</h1>
      {[...GROUPS, ["Quiet beds (need music on)", beds] as Group].map(([title, sounds]) => (
        <section key={title} style={{ marginBottom: 18 }}>
          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>{title}</h2>
          <div style={board}>{sounds.map(([name, play]) => <button key={name} type="button" style={key} onClick={tap(play)}>{name}</button>)}</div>
        </section>
      ))}
      <button type="button" style={{ ...key, padding: "0 18px", marginBottom: 12 }} data-testid="measure-all" onClick={run}>Measure all</button>
      {rows.length > 0 && <Report rows={rows} />}
    </div>
  );
}

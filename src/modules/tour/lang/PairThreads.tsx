// The thread sewn between two partners in lang-pairs. It lives in the gap
// between the columns, whose rows are all the same height, so a row's middle
// is known without measuring anything. A thread is only drawn for a pair that
// has been found.
const COLOURS = ["#ffd166", "#ff8fb8", "#8be28b", "#ffa36b", "#c4b2ff", "#f2f6ff"];

interface PairThreadsProps {
  /** Ids from top to bottom on each side. */
  left: string[];
  right: string[];
  /** The ids that are matched. */
  tied: string[];
}

export function PairThreads({ left, right, tied }: PairThreadsProps) {
  const mid = (row: number) => ((row + 0.5) / left.length) * 100;
  return (
    <span className="lx-threads" aria-hidden="true">
      {tied.map((id) => {
        const from = mid(left.indexOf(id));
        const to = mid(right.indexOf(id));
        const d = `M0 ${from} C70 ${from} 30 ${to} 100 ${to}`;
        const colour = COLOURS[left.indexOf(id) % COLOURS.length];
        return (
          <span key={id} className="lx-thread" style={{ color: colour }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d={d} className="is-ink" />
              <path d={d} className="is-yarn" />
              <path d={d} className="is-twist" />
            </svg>
            <i style={{ top: `${from}%`, left: 0 }} />
            <i style={{ top: `${to}%`, left: "100%" }} className="is-end" />
          </span>
        );
      })}
    </span>
  );
}

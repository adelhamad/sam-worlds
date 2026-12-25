// The twelve agent signs of the picture code: chunky toy shapes on a 40 x 40 grid.
import type { ReactNode } from "react";
import type { SignId } from "../../../../engine/mech/spy-cipher/code";

const INK = "#16123a";

const ART: Record<SignId, ReactNode> = {
  eye: (
    <>
      <path d="M3 20Q20 3 37 20Q20 37 3 20Z" fill="#fff" />
      <circle cx="20" cy="20" r="8" fill="#3fa9ff" />
      <circle cx="20" cy="20" r="3" fill={INK} />
    </>
  ),
  key: (
    <>
      <path d="M17 17L34 34M28 28l5-5M33 33l4-4" fill="none" strokeWidth="9" />
      <path d="M17 17L34 34M28 28l5-5M33 33l4-4" fill="none" stroke="#ffd166" strokeWidth="4" />
      <circle cx="13" cy="13" r="9.5" fill="#ffd166" />
      <circle cx="13" cy="13" r="3" fill={INK} />
    </>
  ),
  hat: (
    <>
      <path d="M10 26L12 9Q20 13 28 9L30 26Z" fill="#8b6cff" />
      <path d="M10.5 20.5L29.5 20.5L30 26L10 26Z" fill="#ff6f9f" />
      <path d="M2 27Q20 21 38 27Q36 35 20 34Q4 35 2 27Z" fill="#8b6cff" />
    </>
  ),
  lens: (
    <>
      <path d="M25 25L35 35" strokeWidth="10" />
      <path d="M26 26L35 35" stroke="#ff8a3d" strokeWidth="5" />
      <circle cx="16" cy="16" r="12.5" fill="#c9f1ff" />
      <path d="M10 15Q11 10 16 9.5" fill="none" stroke="#fff" strokeWidth="3.5" />
    </>
  ),
  moon: <path d="M26 4A17 17 0 1 0 36 27A14 14 0 0 1 26 4Z" fill="#ffe27a" />,
  star: <path d="M20 3L25 14.5L37.5 15.8L28 24L31 36.5L20 30L9 36.5L12 24L2.5 15.8L15 14.5Z" fill="#ff8a3d" />,
  bolt: <path d="M24 2L7 23H18L14 38L33 16H22Z" fill="#ffe100" />,
  drop: (
    <>
      <path d="M20 3Q33 18 33 25A13 13 0 0 1 7 25Q7 18 20 3Z" fill="#3fa9ff" />
      <path d="M13 25Q13.5 30 18 32" fill="none" stroke="#fff" strokeWidth="3" />
    </>
  ),
  gem: (
    <>
      <path d="M10 6H30L38 16L20 36L2 16Z" fill="#46dba0" />
      <path d="M2 16H38M13 16L20 35L27 16L20 6Z" fill="#a5f5d2" strokeWidth="2" />
    </>
  ),
  flag: (
    <>
      <path d="M10 5Q18 1 24 6T36 7V23Q30 27 24 22T10 22Z" fill="#ff5d73" />
      <path d="M9 4V37" strokeWidth="5" />
    </>
  ),
  wave: (
    <>
      <path d="M3 13Q9 5 15 13T27 13T37 11M3 29Q9 21 15 29T27 29T37 27" fill="none" strokeWidth="9.5" />
      <path d="M3 13Q9 5 15 13T27 13T37 11M3 29Q9 21 15 29T27 29T37 27" fill="none" stroke="#5fe0e8" strokeWidth="4.5" />
    </>
  ),
  print: (
    <g fill="#e39bff">
      <path d="M20 19C27 19 32 27 30 32C28 37 24 34 20 34S12 37 10 32C8 27 13 19 20 19Z" />
      <ellipse cx="7" cy="18" rx="4" ry="5" /><ellipse cx="15" cy="9" rx="4.2" ry="5.5" />
      <ellipse cx="26" cy="9" rx="4.2" ry="5.5" /><ellipse cx="33.5" cy="18" rx="4" ry="5" />
    </g>
  ),
};

export function Sign({ id }: { id: SignId }) {
  return (
    <svg className="spy-cipher-sign" viewBox="-1 -1 42 42" aria-hidden="true" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      {ART[id]}
    </svg>
  );
}

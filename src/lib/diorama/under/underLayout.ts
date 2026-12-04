/** Stage 2 (revision 3): aquarium wall only behind the bar counter; shelves mounted on their own dark wall above it; customers have their own wall. Local y, art px, 560 wide. */
import type { Rect } from "../layout";

export const BAR = {
  leftWall: { x: 10, y: 24, w: 42, h: 176 },          // plain wall surface kept free for posters and neon later (no door)
  aquarium: { x: 76, y: 74, w: 350, h: 102 },         // continuous wall behind the counter and bartender only
  shelfWall: { x: 76, y: 42, w: 350, h: 34 },         // dark industrial back wall the shelves are mounted on
  shelfUnits: [[80, 138], [162, 238], [262, 338], [362, 420]],   // four built-in shelving units; the lamps hang in the gaps between them
  shelves: { x: 78, y: 42, w: 344, h: 42 },
  counter: { x: 76, y: 174, w: 344, h: 58 },
  bartender: { x: 266, y: 94, w: 50, h: 80 },
  comms: { x: 382, y: 148, w: 26, h: 28 },           // the Contact comms device standing on the countertop, right end (antenna included)
  terminal: { x: 376, y: 118, w: 42, h: 40 },
  stools: [110, 166, 222, 278, 334],
  regularStool: 1,                                    // second from the left
  stoolSeat: 200,
  footY: 244,
  pendants: [150, 250, 350],                          // hang in the gaps between shelf bays
  cordTop: 24,
  bulbY: 62,
  leftWall2: { x: 12, y: 100, w: 40, h: 96 },
  customerWall: { x: 450, y: 24, w: 98, h: 176 },
  table: { cx: 496, w: 44, top: 226, foot: 262 },     // the single customer table
  dwellerStool: 456,
  zzz: { x: 468, y: 156, w: 30, h: 34 },              // reserved for the floating Zzz above the sleeper (animation stage)
} as const;

export const BAR_HITS: { id: string; label: string; r: Rect }[] = [
  { id: "about", label: "About Me (bartender)", r: BAR.bartender },
  { id: "contact", label: "Contact (comms device on the counter)", r: BAR.comms },
];

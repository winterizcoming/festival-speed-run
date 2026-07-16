import posterImage from "../assets/one-universe-2026-poster.png";
import type { ArtistVariant, FestivalArtist, FestivalDay, FestivalMap } from "../types";

type RawArtist = [name: string, variant: ArtistVariant];

const dayRows: Record<FestivalDay, RawArtist[][]> = {
  fri: [
    [["MY BLOODY VALENTINE", "headliner"]],
    [["PENDULUM", "sub"]],
    [["YOUSUKE YUK1MATSU", "sub"]],
    [["IDIOTAPE", "sub"], ["YOUNG DAN", "sub"]],
    [["ANNOYINGBOX", "regular"], ["BYE BYE BADMAN", "regular"]],
    [["CHA CHA & THE COUSINS", "regular"], ["DAYANGSUNG", "regular"]],
    [["EFFIE", "regular"], ["HYPNOSIS THERAPY", "regular"], ["LATENCY", "regular"], ["RESCENE", "regular"]],
    [["WE DEM BOYZ", "sub"]],
    [["THE ROSE", "headliner"]],
  ],
  sat: [
    [["THE XX", "headliner"], ["TURNSTILE", "headliner"]],
    [["JOEY VALENCE & BRAE", "sub"]],
    [["JAGWAR TWIN", "sub"]],
    [["CAR, THE GARDEN", "sub"], ["CRYING NUT", "sub"]],
    [["1300", "regular"], ["87DANCE", "regular"], ["GONGWON", "regular"]],
    [["MOYO", "regular"]],
    [["SNAKE CHICKEN SOUP", "regular"], ["WAH WAH WAH", "regular"]],
    [["AKMU", "headliner"]],
  ],
  sun: [],
};

export const dayLabels: Record<FestivalDay, string> = {
  fri: "DAY 1 · JUL. 25",
  sat: "DAY 2 · JUL. 26",
  sun: "",
};

const dayOrder: FestivalDay[] = ["fri", "sat"];
const rowY: Record<FestivalDay, number[]> = {
  fri: [320, 375, 420, 461, 500, 537, 574, 612, 657],
  sat: [746, 795, 836, 875, 912, 948, 984, 1040],
  sun: [],
};

export const lineup: FestivalArtist[] = dayOrder.flatMap((day) =>
  dayRows[day].flatMap((artists, row) => artists.map(([name, variant], rowIndex) => ({
    id: `${day}-${name.toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-")}`,
    name,
    day,
    order: 0,
    row,
    variant,
    anchor: { x: rowIndex, y: rowY[day][row], width: 0, height: variant === "headliner" ? 52 : variant === "sub" ? 42 : 31 },
  }))),
).map((artist, index) => ({ ...artist, order: index + 1 }));

export const lineupRows: Record<FestivalDay, FestivalArtist[][]> = {
  fri: dayRows.fri.map((row) => row.map(([name]) => lineup.find((artist) => artist.name === name)!)),
  sat: dayRows.sat.map((row) => row.map(([name]) => lineup.find((artist) => artist.name === name)!)),
  sun: [],
};

export const oneUniverse2026Map: FestivalMap = {
  id: "one-universe-2026",
  title: "2026 ONE UNIVERSE FESTIVAL",
  caption: "ONE UNIVERSE FESTIVAL 2026",
  image: posterImage,
  imageAlt: "2026 One Universe Festival 포스터",
  canvasWidth: 1086,
  canvasHeight: 1448,
  content: { left: 110, top: 300, width: 866, gap: 30 },
  dayLabels,
  dayOrderList: dayOrder,
  lineup,
  lineupRows,
  posterMasks: [],
};

export const totalArtists = lineup.length;

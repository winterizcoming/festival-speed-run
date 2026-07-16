import posterImage from "../assets/sound-berry-festa-2026-poster.png";
import type { ArtistVariant, FestivalArtist, FestivalDay, FestivalMap } from "../types";

type RawArtist = [name: string, variant: ArtistVariant];

const dayRows: Record<FestivalDay, RawArtist[][]> = {
  fri: [
    [["다다다", "sub"], ["데이먼스 이어", "sub"], ["멜로망스", "sub"], ["Myuk", "sub"]],
    [["송소희", "regular"], ["10CM", "regular"], ["CNBLUE", "regular"]],
    [["정수민", "regular"], ["정우", "regular"], ["최유리", "regular"]],
    [["하이파이유니콘", "regular"], ["하현상", "regular"], ["한요한", "regular"]],
  ],
  sat: [
    [["극동아시아타이거즈", "sub"], ["나상현씨밴드", "sub"], ["리도어", "sub"]],
    [["메가 신소스케", "regular"], ["쏜애플", "regular"], ["오월오일", "regular"], ["윤마치", "regular"]],
    [["이승윤", "regular"], ["ChoQMay", "regular"], ["캔트비블루", "regular"]],
    [["컨파인드 화이트", "regular"], ["하츠웨이브", "regular"], ["한로로", "regular"]],
  ],
  sun: [],
};

export const dayLabels: Record<FestivalDay, string> = {
  fri: "DAY 1 · 18, SAT",
  sat: "DAY 2 · 19, SUN",
  sun: "",
};

const dayOrder: FestivalDay[] = ["fri", "sat"];
const rowY: Record<FestivalDay, number[]> = {
  fri: [490, 548, 606, 664],
  sat: [880, 938, 996, 1054],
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
    anchor: { x: rowIndex, y: rowY[day][row], width: 0, height: variant === "sub" ? 42 : 31 },
  }))),
).map((artist, index) => ({ ...artist, order: index + 1 }));

export const lineupRows: Record<FestivalDay, FestivalArtist[][]> = {
  fri: dayRows.fri.map((row) => row.map(([name]) => lineup.find((artist) => artist.name === name)!)),
  sat: dayRows.sat.map((row) => row.map(([name]) => lineup.find((artist) => artist.name === name)!)),
  sun: [],
};

export const soundBerryFesta2026Map: FestivalMap = {
  id: "sound-berry-festa-2026",
  title: "2026 SOUND BERRY FESTA",
  caption: "SOUND BERRY FESTA ’26",
  image: posterImage,
  imageAlt: "SOUND BERRY FESTA ’26 포스터",
  canvasWidth: 1122,
  canvasHeight: 1402,
  content: { left: 95, top: 560, width: 932, gap: 180 },
  dayLabels,
  dayOrderList: dayOrder,
  lineup,
  lineupRows,
  posterMasks: [],
};

export const totalArtists = lineup.length;

import posterImage from "../assets/jeonju-ultimate-2026-poster.png";
import type { ArtistVariant, FestivalArtist, FestivalDay, FestivalMap } from "../types";

type RawArtist = [name: string, variant: ArtistVariant];

const dayRows: Record<FestivalDay, RawArtist[][]> = {
  fri: [
    [["FLOW", "sub"], ["10CM", "sub"], ["페퍼톤스", "sub"], ["로맨틱펀치", "sub"], ["숀", "sub"]],
    [["SABASISTER", "regular"], ["QWER", "regular"], ["나상현씨밴드", "regular"], ["오월오일", "regular"], ["루시", "regular"]],
    [["디에이드", "regular"], ["ONEWE", "regular"], ["can’t be blue", "regular"], ["KAMI WA SAIKOROWO FURANAI", "regular"]],
    [["그림즐리", "regular"], ["송은채", "regular"], ["다다다", "regular"], ["Tokai", "regular"], ["하츠웨이브", "regular"], ["NIBUY", "regular"]],
  ],
  sat: [
    [["자우림", "sub"], ["NELL", "sub"], ["국카스텐", "sub"], ["블랙홀", "sub"], ["리도어", "sub"]],
    [["극동아시아타이거즈", "regular"], ["브로큰발렌타인", "regular"], ["레이지본", "regular"], ["신빠람 이박사", "regular"]],
    [["까치산", "regular"], ["송소희", "regular"], ["윤마치", "regular"], ["밴드기린", "regular"], ["와와와", "regular"], ["고니", "regular"], ["천진우", "regular"]],
    [["이십사일", "regular"], ["D82", "regular"], ["Nyteh", "regular"], ["LIF", "regular"]],
  ],
  sun: [
    [["YB", "sub"], ["김광진", "sub"], ["Sable Hills", "sub"], ["IDIOTAPE", "sub"], ["Knosis", "sub"]],
    [["너드커넥션", "regular"], ["카디", "regular"], ["더 픽스", "regular"], ["소닉스톤즈", "regular"], ["EMNW", "regular"], ["초록불꽃소년단", "regular"]],
    [["라이엇키즈", "regular"], ["Snake Chicken Soup", "regular"], ["스키조", "regular"], ["Synsnake", "regular"]],
    [["타카피", "regular"], ["드링킹소년소녀합창단", "regular"], ["루아멜", "regular"], ["BrokenTeeth", "regular"], ["우무해", "regular"]],
  ],
};

export const dayLabels: Record<FestivalDay, string> = {
  fri: "8.14(금)",
  sat: "8.15(토)",
  sun: "8.16(일)",
};

const dayOrder: FestivalDay[] = ["fri", "sat", "sun"];
const rowY: Record<FestivalDay, number[]> = {
  fri: [430, 474, 518, 562],
  sat: [700, 744, 788, 832],
  sun: [1000, 1044, 1088, 1132],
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
  sun: dayRows.sun.map((row) => row.map(([name]) => lineup.find((artist) => artist.name === name)!)),
};

export const jeonjuUltimate2026Map: FestivalMap = {
  id: "jeonju-ultimate-2026",
  title: "2026 JEONJU ULTIMATE MUSIC FESTIVAL",
  caption: "JEONJU ULTIMATE MUSIC FESTIVAL 2026",
  image: posterImage,
  imageAlt: "2026 전주 얼티밋 뮤직 페스티벌 포스터",
  canvasWidth: 1114,
  canvasHeight: 1412,
  content: { left: 78, top: 392, width: 958, gap: 115 },
  dayLabels,
  dayOrderList: dayOrder,
  lineup,
  lineupRows,
  posterMasks: [],
};

export const totalArtists = lineup.length;

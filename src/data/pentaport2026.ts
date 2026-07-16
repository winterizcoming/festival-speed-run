import type { ArtistVariant, FestivalArtist, FestivalDay } from "../types";
import posterImage from "../assets/pentaport-2026-poster.jpg";

type RawArtist = [name: string, variant: ArtistVariant];

const dayRows: Record<FestivalDay, RawArtist[][]> = {
  fri: [
    [["KHRUANGBIN", "headliner"]],
    [["더 발룬티어스", "sub"], ["쏜애플", "sub"]],
    [["The Lemon Twigs", "regular"], ["나상현씨밴드", "regular"], ["더 픽스", "regular"], ["The Poles", "regular"], ["머드 더 스튜던트", "regular"]],
    [["MONO NO AWARE", "regular"], ["브로큰 발렌타인", "regular"], ["신인류", "regular"], ["심아일랜드", "regular"], ["윤마치", "regular"]],
    [["키라라", "regular"], ["포져군단", "regular"], ["피치트럭하이재커스", "regular"], ["향우회", "regular"], ["QWER", "regular"]],
  ],
  sat: [
    [["MASSIVE ATTACK", "headliner"]],
    [["The Jesus & Mary Chain", "sub"], ["혁오", "sub"], ["이승윤", "sub"]],
    [["장필순", "regular"], ["권진아", "regular"], ["극동아시아타이거즈", "regular"], ["never young beach", "regular"], ["더 긱스", "regular"]],
    [["릴리 잇 머신", "regular"], ["baan", "regular"], ["산보", "regular"], ["Song Dongye", "regular"], ["세이수미", "regular"]],
    [["Isyana Sarasvati", "regular"], ["우륵과 풍각쟁이들", "regular"], ["잭킹콩", "regular"], ["청요일", "regular"]],
    [["초록불꽃소년단", "regular"], ["TURTLE ISLAND", "regular"], ["하이파이유니콘", "regular"], ["할로우 잰", "regular"]],
  ],
  sun: [
    [["PIXIES", "headliner"]],
    [["실리카겔", "sub"], ["술탄오브더디스코", "sub"], ["Original Love", "sub"]],
    [["노이즈가든", "regular"], ["감귤서리단", "regular"], ["Nyteh", "regular"], ["다브다", "regular"], ["드래곤포니", "regular"], ["리도어", "regular"], ["백현진", "regular"], ["betcover!!", "regular"]],
    [["봉제인간", "regular"], ["아시안 스파이스 하우스", "regular"], ["이날치", "regular"], ["컨파인드 화이트", "regular"], ["터치드", "regular"], ["팻햄스터 & 강뉴", "regular"]],
  ],
};

export const dayLabels: Record<FestivalDay, string> = {
  fri: "FRI. JUL 31",
  sat: "SAT. AUG 1",
  sun: "SUN. AUG 2",
};

const dayOrder: FestivalDay[] = ["fri", "sat", "sun"];

const rowY: Record<FestivalDay, number[]> = {
  fri: [220, 272, 326, 364, 402],
  sat: [464, 516, 568, 606, 644, 682],
  sun: [780, 832, 884, 922],
};

export const lineup: FestivalArtist[] = dayOrder.flatMap((day) =>
  dayRows[day].flatMap((artists, row) =>
    artists.map(([name, variant], rowIndex) => ({
      id: `${day}-${name.toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-")}`,
      name,
      day,
      order: 0,
      row,
      variant,
      anchor: {
        x: rowIndex,
        y: rowY[day][row],
        width: 0,
        height: variant === "headliner" ? 52 : variant === "sub" ? 42 : 31,
      },
    })),
  ),
).map((artist, index) => ({ ...artist, order: index + 1 }));

export const lineupRows: Record<FestivalDay, FestivalArtist[][]> = dayOrder.reduce(
  (acc, day) => {
    acc[day] = dayRows[day].map((row) =>
      row.map(([name]) => lineup.find((artist) => artist.name === name)!),
    );
    return acc;
  },
  {} as Record<FestivalDay, FestivalArtist[][]>,
);

export const posterMasks = [
  { left: 252, top: 0, width: 338, height: 211 },
  { left: 55, top: 95, width: 739, height: 74 },
  { left: 129, top: 137, width: 617, height: 74 },
  { left: 111, top: 412, width: 624, height: 103 },
  { left: 111, top: 630, width: 624, height: 103 },
  { left: 84, top: 309, width: 677, height: 103 },
  { left: 0, top: 670, width: 846, height: 94 },
  { left: 194, top: 270, width: 457, height: 103 },
  { left: 194, top: 588, width: 457, height: 103 },
] as const;

export const dayOrderList = dayOrder;
export const totalArtists = lineup.length;

export const pentaport2026Map = {
  id: "pentaport-2026",
  title: "2026 INCHEON PENTAPORT",
  caption: "INCHEON PENTAPORT 2026",
  image: posterImage,
  imageAlt: "인천 펜타포트 록 페스티벌 2026 포스터",
  canvasWidth: 969,
  canvasHeight: 1211,
  content: { left: 83, top: 220, width: 801, gap: 55 },
  dayLabels,
  dayOrderList,
  lineup,
  lineupRows,
  posterMasks,
} as const;

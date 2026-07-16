import posterImage from "../assets/busan-rock-2026-poster.jpg";
import type { ArtistVariant, FestivalArtist, FestivalDay, FestivalMap } from "../types";

type RawArtist = [name: string, variant: ArtistVariant];

const dayRows: Record<FestivalDay, RawArtist[][]> = {
  fri: [
    [["Avenged Sevenfold", "headliner"]],
    [["이승윤", "sub"], ["CreepHyp", "sub"]],
    [["공원", "regular"], ["다다다", "regular"], ["DYGL", "regular"], ["로맨틱펀치", "regular"], ["Redoor", "regular"], ["밴드기린", "regular"]],
    [["Xdinary Heroes", "regular"], ["KARDI", "regular"], ["페퍼톤스", "regular"], ["한요한", "regular"], ["hathaw9y", "regular"]],
  ],
  sat: [
    [["Megadeth", "headliner"]],
    [["Suchmos", "sub"], ["잔나비", "sub"], ["터치드", "sub"]],
    [["고고학", "regular"], ["스카웨이커스", "regular"], ["SPACEY JANE", "regular"], ["오월오일", "regular"]],
    [["WOODZ", "regular"], ["이츠", "regular"], ["캔트비블루", "regular"], ["프랭클리", "regular"]],
  ],
  sun: [
    [["송골매", "sub"], ["CNBLUE", "sub"], ["한로로", "sub"], ["Hitsujibungaku", "sub"]],
    [["까치산", "regular"], ["극동아시아타이거즈", "regular"], ["김뜻돌", "regular"], ["김성규", "regular"], ["너드커넥션", "regular"]],
    [["Dragon Pony", "regular"], ["레이지본", "regular"], ["Ardhito Pramono", "regular"], ["양치기소년단", "regular"]],
    [["오이스터즈", "regular"], ["카더가든", "regular"]],
  ],
};

export const dayLabels: Record<FestivalDay, string> = {
  fri: "10/2 FRI",
  sat: "10/3 SAT",
  sun: "10/4 SUN",
};

const dayOrder: FestivalDay[] = ["fri", "sat", "sun"];
const rowY: Record<FestivalDay, number[]> = {
  fri: [620, 676, 722, 764],
  sat: [850, 906, 952, 994],
  sun: [1080, 1126, 1168, 1210],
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
    acc[day] = dayRows[day].map((row) => row.map(([name]) => lineup.find((artist) => artist.name === name)!));
    return acc;
  },
  {} as Record<FestivalDay, FestivalArtist[][]>,
);

// The official first-lineup artwork is reused as the visual frame. The blank
// central panel is masked and rebuilt with independent HTML text layers.
export const posterMasks = [
  { left: 114, top: 284, width: 942, height: 1085, background: "#f6f2e9" },
] as const;

export const busanRock2026Map: FestivalMap = {
  id: "busan-rock-2026",
  title: "2026 BUSAN ROCK FESTIVAL",
  caption: "BUSAN ROCK FESTIVAL 2026",
  image: posterImage,
  imageAlt: "2026 부산국제록페스티벌 2nd lineup 포스터",
  canvasWidth: 1170,
  canvasHeight: 1462,
  content: { left: 145, top: 327, width: 880, gap: 48 },
  dayLabels,
  dayOrderList: dayOrder,
  lineup,
  lineupRows,
  posterMasks,
};

export const totalArtists = lineup.length;

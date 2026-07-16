import { describe, expect, it } from "vitest";
import { jeonjuUltimate2026Map } from "./jeonjuUltimate2026";
import { oneUniverse2026Map } from "./oneUniverse2026";
import { soundBerryFesta2026Map } from "./soundBerryFesta2026";
import { busanRock2026Map } from "./busanRock2026";
import { festivalMaps } from "./festivals";

describe("additional 2026 festival maps", () => {
  it("exposes all five maps in carousel order", () => {
    expect(festivalMaps.map((festival) => festival.id)).toEqual([
      "pentaport-2026",
      "busan-rock-2026",
      "one-universe-2026",
      "jeonju-ultimate-2026",
      "sound-berry-festa-2026",
    ]);
  });

  it("keeps the One Universe lineup and visual hierarchy in order", () => {
    expect(oneUniverse2026Map.lineup.map((artist) => artist.name)).toEqual([
      "MY BLOODY VALENTINE", "PENDULUM", "YOUSUKE YUK1MATSU", "IDIOTAPE", "YOUNG DAN",
      "ANNOYINGBOX", "BYE BYE BADMAN", "CHA CHA & THE COUSINS", "DAYANGSUNG", "EFFIE",
      "HYPNOSIS THERAPY", "LATENCY", "RESCENE", "WE DEM BOYZ", "THE ROSE",
      "THE XX", "TURNSTILE", "JOEY VALENCE & BRAE", "JAGWAR TWIN", "CAR, THE GARDEN",
      "CRYING NUT", "1300", "87DANCE", "GONGWON", "MOYO", "SNAKE CHICKEN SOUP",
      "WAH WAH WAH", "AKMU",
    ]);
    expect(oneUniverse2026Map.lineup[0].name).toBe("MY BLOODY VALENTINE");
    expect(oneUniverse2026Map.lineup[7].name).toBe("CHA CHA & THE COUSINS");
    expect(oneUniverse2026Map.lineup[27].name).toBe("AKMU");
    expect(oneUniverse2026Map.lineup[0].variant).toBe("headliner");
    expect(oneUniverse2026Map.lineup[27].variant).toBe("headliner");
  });

  it("contains all 60 Jeonju artists across three days", () => {
    expect(jeonjuUltimate2026Map.lineup.map((artist) => artist.name)).toEqual([
      "FLOW", "10CM", "페퍼톤스", "로맨틱펀치", "숀", "SABASISTER", "QWER", "나상현씨밴드", "오월오일", "루시",
      "디에이드", "ONEWE", "can’t be blue", "KAMI WA SAIKOROWO FURANAI", "그림즐리", "송은채", "다다다", "Tokai", "하츠웨이브", "NIBUY",
      "자우림", "NELL", "국카스텐", "블랙홀", "리도어", "극동아시아타이거즈", "브로큰발렌타인", "레이지본", "신빠람 이박사", "까치산",
      "송소희", "윤마치", "밴드기린", "와와와", "고니", "천진우", "이십사일", "D82", "Nyteh", "LIF",
      "YB", "김광진", "Sable Hills", "IDIOTAPE", "Knosis", "너드커넥션", "카디", "더 픽스", "소닉스톤즈", "EMNW",
      "초록불꽃소년단", "라이엇키즈", "Snake Chicken Soup", "스키조", "Synsnake", "타카피", "드링킹소년소녀합창단", "루아멜", "BrokenTeeth", "우무해",
    ]);
    expect(jeonjuUltimate2026Map.lineup[0].name).toBe("FLOW");
    expect(jeonjuUltimate2026Map.lineup[19].name).toBe("NIBUY");
    expect(jeonjuUltimate2026Map.lineup[20].name).toBe("자우림");
    expect(jeonjuUltimate2026Map.lineup[40].name).toBe("YB");
    expect(jeonjuUltimate2026Map.lineup[59].name).toBe("우무해");
  });

  it("keeps the 26 Sound Berry artists in the supplied order", () => {
    expect(soundBerryFesta2026Map.lineup.map((artist) => artist.name)).toEqual([
      "다다다", "데이먼스 이어", "멜로망스", "Myuk", "송소희", "10CM", "CNBLUE", "정수민", "정우", "최유리",
      "하이파이유니콘", "하현상", "한요한", "극동아시아타이거즈", "나상현씨밴드", "리도어", "메가 신소스케", "쏜애플",
      "오월오일", "윤마치", "이승윤", "ChoQMay", "캔트비블루", "컨파인드 화이트", "하츠웨이브", "한로로",
    ]);
    expect(soundBerryFesta2026Map.lineup[0].name).toBe("다다다");
    expect(soundBerryFesta2026Map.lineup[12].name).toBe("한요한");
    expect(soundBerryFesta2026Map.lineup[13].name).toBe("극동아시아타이거즈");
    expect(soundBerryFesta2026Map.lineup[25].name).toBe("한로로");
  });

  it("keeps poster coordinates tied to the source image aspect ratio", () => {
    expect(busanRock2026Map.canvasWidth / busanRock2026Map.canvasHeight).toBeCloseTo(1170 / 1462, 5);
    expect(oneUniverse2026Map.content).toEqual({ left: 110, top: 300, width: 866, gap: 30 });
    expect(jeonjuUltimate2026Map.content.gap).toBe(115);
    expect(soundBerryFesta2026Map.content.gap).toBe(180);
  });
});

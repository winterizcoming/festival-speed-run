export const LINEUP_VERSION = "2026-lineup-v1";

export const festivalLineups = {
  "pentaport-2026": ["KHRUANGBIN", "더 발룬티어스", "쏜애플", "The Lemon Twigs", "나상현씨밴드", "더 픽스", "The Poles", "머드 더 스튜던트", "MONO NO AWARE", "브로큰 발렌타인", "신인류", "심아일랜드", "윤마치", "키라라", "포져군단", "피치트럭하이재커스", "향우회", "QWER", "MASSIVE ATTACK", "The Jesus & Mary Chain", "혁오", "이승윤", "장필순", "권진아", "극동아시아타이거즈", "never young beach", "더 긱스", "릴리 잇 머신", "baan", "산보", "Song Dongye", "세이수미", "Isyana Sarasvati", "우륵과 풍각쟁이들", "잭킹콩", "청요일", "초록불꽃소년단", "TURTLE ISLAND", "하이파이유니콘", "할로우 잰", "PIXIES", "실리카겔", "술탄오브더디스코", "Original Love", "노이즈가든", "감귤서리단", "Nyteh", "다브다", "드래곤포니", "리도어", "백현진", "betcover!!", "봉제인간", "아시안 스파이스 하우스", "이날치", "컨파인드 화이트", "터치드", "팻햄스터 & 강뉴"],
  "busan-rock-2026": ["Avenged Sevenfold", "이승윤", "CreepHyp", "공원", "다다다", "DYGL", "로맨틱펀치", "Redoor", "밴드기린", "Xdinary Heroes", "KARDI", "페퍼톤스", "한요한", "hathaw9y", "Megadeth", "Suchmos", "잔나비", "터치드", "고고학", "스카웨이커스", "SPACEY JANE", "오월오일", "WOODZ", "이츠", "캔트비블루", "프랭클리", "송골매", "CNBLUE", "한로로", "Hitsujibungaku", "까치산", "극동아시아타이거즈", "김뜻돌", "김성규", "너드커넥션", "Dragon Pony", "레이지본", "Ardhito Pramono", "양치기소년단", "오이스터즈", "카더가든"],
  "one-universe-2026": ["MY BLOODY VALENTINE", "PENDULUM", "YOUSUKE YUK1MATSU", "IDIOTAPE", "YOUNG DAN", "ANNOYINGBOX", "BYE BYE BADMAN", "CHA CHA & THE COUSINS", "DAYANGSUNG", "EFFIE", "HYPNOSIS THERAPY", "LATENCY", "RESCENE", "WE DEM BOYZ", "THE ROSE", "THE XX", "TURNSTILE", "JOEY VALENCE & BRAE", "JAGWAR TWIN", "CAR, THE GARDEN", "CRYING NUT", "1300", "87DANCE", "GONGWON", "MOYO", "SNAKE CHICKEN SOUP", "WAH WAH WAH", "AKMU"],
  "jeonju-ultimate-2026": ["FLOW", "10CM", "페퍼톤스", "로맨틱펀치", "숀", "SABASISTER", "QWER", "나상현씨밴드", "오월오일", "루시", "디에이드", "ONEWE", "can’t be blue", "KAMI WA SAIKOROWO FURANAI", "그림즐리", "송은채", "다다다", "Tokai", "하츠웨이브", "NIBUY", "자우림", "NELL", "국카스텐", "블랙홀", "리도어", "극동아시아타이거즈", "브로큰발렌타인", "레이지본", "신빠람 이박사", "까치산", "송소희", "윤마치", "밴드기린", "와와와", "고니", "천진우", "이십사일", "D82", "Nyteh", "LIF", "YB", "김광진", "Sable Hills", "IDIOTAPE", "Knosis", "너드커넥션", "카디", "더 픽스", "소닉스톤즈", "EMNW", "초록불꽃소년단", "라이엇키즈", "Snake Chicken Soup", "스키조", "Synsnake", "타카피", "드링킹소년소녀합창단", "루아멜", "BrokenTeeth", "우무해"],
  "sound-berry-festa-2026": ["다다다", "데이먼스 이어", "멜로망스", "Myuk", "송소희", "10CM", "CNBLUE", "정수민", "정우", "최유리", "하이파이유니콘", "하현상", "한요한", "극동아시아타이거즈", "나상현씨밴드", "리도어", "메가 신소스케", "쏜애플", "오월오일", "윤마치", "이승윤", "ChoQMay", "캔트비블루", "컨파인드 화이트", "하츠웨이브", "한로로"],
} as const;

export type FestivalId = keyof typeof festivalLineups;

export function isFestivalId(value: string): value is FestivalId {
  return Object.prototype.hasOwnProperty.call(festivalLineups, value);
}


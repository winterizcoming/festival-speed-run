import { busanRock2026Map } from "./busanRock2026";
import { jeonjuUltimate2026Map } from "./jeonjuUltimate2026";
import { oneUniverse2026Map } from "./oneUniverse2026";
import { pentaport2026Map } from "./pentaport2026";
import { soundBerryFesta2026Map } from "./soundBerryFesta2026";

export const festivalMaps = [
  pentaport2026Map,
  busanRock2026Map,
  oneUniverse2026Map,
  jeonjuUltimate2026Map,
  soundBerryFesta2026Map,
] as const;
export const defaultFestival = pentaport2026Map;

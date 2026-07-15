import { compareTypedValue, splitGraphemes } from "../game/typing";
import type { FestivalArtist } from "../types";

type ArtistTextProps = {
  artist: FestivalArtist;
  state: "completed" | "active" | "pending";
  typedValue?: string;
};

export default function ArtistText({ artist, state, typedValue = "" }: ArtistTextProps) {
  const targetUnits = splitGraphemes(artist.name);
  const typedUnits = splitGraphemes(typedValue);
  const comparison = compareTypedValue(artist.name, typedValue);
  const visibleUnits = state === "active"
    ? [
        ...targetUnits.map((unit, index) => {
          if (index < comparison.matchedLength) return { unit, kind: "typed" as const };
          if (index < typedUnits.length) return { unit: typedUnits[index], kind: "error" as const };
          return { unit, kind: "rest" as const };
        }),
        ...typedUnits.slice(targetUnits.length).map((unit) => ({ unit, kind: "error" as const })),
      ]
    : targetUnits.map((unit) => ({ unit, kind: "rest" as const }));

  return (
    <span className={`artist-text artist-text--${artist.variant} artist-text--${state}`} aria-label={artist.name}>
      {state === "completed" ? targetUnits.map((unit, index) => (
        <span key={`${unit}-${index}`} className="artist-text__unit artist-text__unit--typed">{unit}</span>
      )) : visibleUnits.map(({ unit, kind }, index) => (
        <span key={`${unit}-${index}`} className={`artist-text__unit artist-text__unit--${kind}`}>{unit}</span>
      ))}
    </span>
  );
}

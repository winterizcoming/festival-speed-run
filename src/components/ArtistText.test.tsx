import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ArtistText from "./ArtistText";

const artist = {
  id: "nasanghyeon-regular",
  name: "나상현씨밴드",
  day: "fri" as const,
  order: 5,
  row: 1,
  variant: "regular" as const,
  anchor: { x: 0, y: 0, width: 1, height: 1 },
};

describe("ArtistText", () => {
  it("shows the complete wrong input in red after the first mismatch", () => {
    render(<ArtistText artist={artist} state="active" typedValue="나상현씨휘뚜르마뚜르" />);

    const text = screen.getByLabelText("나상현씨밴드");
    expect(text).toHaveTextContent("나상현씨휘뚜르마뚜르");
    expect(text.querySelectorAll(".artist-text__unit--typed")).toHaveLength(4);
    expect(text.querySelectorAll(".artist-text__unit--error")).toHaveLength(6);
  });
});

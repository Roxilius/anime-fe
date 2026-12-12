import { describe, expect, it } from "vitest";

import { cleanScore, episodeNumber, firstTitle, paragraphs, posterUrl } from "@/shared/sources/text";

describe("text utils", () => {
  it("cleanScore", () => {
    expect(cleanScore("★ 6.96")).toBe("6.96");
    expect(cleanScore("Rating 0.0")).toBeUndefined();
    expect(cleanScore("")).toBeUndefined();
    expect(cleanScore(8.5)).toBe("8.50");
  });

  it("firstTitle mengambil bagian sebelum tab", () => {
    expect(firstTitle("A\t\t\tA Episode 1")).toBe("A");
    expect(firstTitle("  B  ")).toBe("B");
  });

  it("posterUrl hanya https, mengganti thumbnail kecil", () => {
    expect(posterUrl("https://x.com/a-212x300.jpg")).toBe("https://x.com/a.jpg");
    expect(posterUrl("https://x.com/a-768x1024.jpg")).toBe("https://x.com/a-768x1024.jpg");
    expect(posterUrl("https://x.com/a.webp")).toBe("https://x.com/a.webp");
    expect(posterUrl("http://x.com/a.jpg")).toBeUndefined();
    expect(posterUrl(null)).toBeUndefined();
  });

  it("episodeNumber", () => {
    expect(episodeNumber("wu-dong-qian-kun-season-7-episode-05-subtitle-indonesia")).toBe("5");
    expect(episodeNumber("Eps 10/12")).toBe("10");
    expect(episodeNumber("12")).toBe("12");
    expect(episodeNumber("Ongoing")).toBeUndefined();
  });

  it("paragraphs", () => {
    expect(paragraphs("a\n\nb\n c ")).toEqual(["a", "b", "c"]);
    expect(paragraphs(["x", 1, "y"])).toEqual(["x", "y"]);
  });
});

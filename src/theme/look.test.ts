import { expect, it } from "vitest";
import { defaultLook, parseLook } from "./look";

it("reads a saved look", () => {
  const look = { palette: "ocean", mode: "dark", animate: false };
  expect(parseLook(JSON.stringify(look))).toEqual(look);
});

it.each([null, "", "{broken", "null", "[]", '{"palette":"gone","mode":"neon","animate":"yes"}'])(
  "falls back to a readable look for %s",
  (text) => {
    expect(parseLook(text)).toEqual(defaultLook);
  },
);

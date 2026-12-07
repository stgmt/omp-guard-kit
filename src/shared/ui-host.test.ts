import { describe, expect, it } from "vitest";
import { hostColumns } from "./ui-host";

describe("hostColumns", () => {
  it("reads OMP's size()", () => {
    expect(
      hostColumns({
        requestRender() {},
        size: () => ({ columns: 120, rows: 40 }),
      }),
    ).toBe(120);
  });

  it("reads pi's terminal", () => {
    expect(
      hostColumns({
        requestRender() {},
        terminal: { columns: 90, rows: 30 },
      }),
    ).toBe(90);
  });

  it("prefers size() when both are present", () => {
    expect(
      hostColumns({
        requestRender() {},
        size: () => ({ columns: 120, rows: 40 }),
        terminal: { columns: 90, rows: 30 },
      }),
    ).toBe(120);
  });

  it("falls back to 80 when the host exposes neither", () => {
    expect(hostColumns({ requestRender() {} })).toBe(80);
  });
});

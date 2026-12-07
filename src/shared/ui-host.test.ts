import { describe, expect, it } from "vitest";
import { hostColumns, type PromptHost } from "./ui-host";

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

  it("falls back when size() returns no object", () => {
    const host = {
      requestRender() {},
      size: () => undefined,
    } as unknown as PromptHost;
    expect(hostColumns(host)).toBe(80);
  });

  it("falls back when size() throws", () => {
    expect(
      hostColumns({
        requestRender() {},
        size: () => {
          throw new Error("terminal detached");
        },
      }),
    ).toBe(80);
  });

  it("falls back when size() reports a non-finite width", () => {
    expect(
      hostColumns({
        requestRender() {},
        size: () => ({ columns: Number.NaN }),
      }),
    ).toBe(80);
  });
});

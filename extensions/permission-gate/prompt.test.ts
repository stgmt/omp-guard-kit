import { describe, expect, it, vi } from "vitest";
import type { PromptHost } from "../../src/shared/ui-host";
import { NOOP_THEME } from "../../tests/utils/theme";
import { createPermissionGateConfirmComponent } from "./prompt";

type ConfirmResult = "allow" | "allow-session" | "deny" | "stop";

function mount(
  command: string,
  description = "recursive delete",
  host: PromptHost = {
    terminal: { rows: 40, columns: 80 },
    requestRender: vi.fn(),
  },
) {
  let captured: ConfirmResult | undefined;
  const done = (result: ConfirmResult) => {
    captured = result;
  };

  const component = createPermissionGateConfirmComponent(command, description)(
    host,
    NOOP_THEME,
    {},
    done,
  );

  return {
    component,
    result: () => captured,
  };
}

describe("createPermissionGateConfirmComponent", () => {
  it("renders without throwing", () => {
    const { component } = mount("rm -rf /");
    expect(() => component.render(80)).not.toThrow();
  });

  it("allows with y / enter keys", () => {
    for (const key of ["y", "Y", "\r"]) {
      const { component, result } = mount("rm -rf /");
      component.handleInput(key);
      expect(result()).toBe("allow");
    }
  });

  it("handles keys when the host exposes size() instead of terminal", () => {
    const { component, result } = mount("rm -rf /", "recursive delete", {
      size: () => ({ columns: 80, rows: 40 }),
      requestRender: vi.fn(),
    });

    expect(() => component.handleInput("y")).not.toThrow();
    expect(result()).toBe("allow");
  });

  it("scrolls when the host exposes size()", () => {
    const command = Array.from(
      { length: 20 },
      (_, index) => `line ${index + 1}`,
    ).join("\n");
    const { component, result } = mount(command, "recursive delete", {
      size: () => ({ columns: 80, rows: 40 }),
      requestRender: vi.fn(),
    });

    expect(() => component.handleInput("j")).not.toThrow();
    expect(() => component.handleInput("k")).not.toThrow();
    expect(result()).toBeUndefined();
  });

  it("allows without reading a failing host size", () => {
    const { component, result } = mount("rm -rf /", "recursive delete", {
      size: () => {
        throw new Error("terminal detached");
      },
      requestRender: vi.fn(),
    });

    expect(() => component.handleInput("y")).not.toThrow();
    expect(result()).toBe("allow");
  });

  it("grants session with a", () => {
    const { component, result } = mount("rm -rf /");
    component.handleInput("a");
    expect(result()).toBe("allow-session");
  });

  it("denies with n / esc", () => {
    const { component, result } = mount("rm -rf /");
    component.handleInput("n");
    expect(result()).toBe("deny");
  });

  it("emits stop when s is pressed", () => {
    const { component, result } = mount("rm -rf /");
    component.handleInput("s");
    expect(result()).toBe("stop");
  });

  it("emits stop when S is pressed", () => {
    const { component, result } = mount("rm -rf /");
    component.handleInput("S");
    expect(result()).toBe("stop");
  });

  it("does nothing for unrelated keys", () => {
    const { component, result } = mount("rm -rf /");
    component.handleInput("x");
    expect(result()).toBeUndefined();
  });

  it("rendered footer contains the stop hint", () => {
    const { component } = mount("rm -rf /");
    const rendered = component.render(80);
    const output = Array.isArray(rendered)
      ? rendered.join("\n")
      : String(rendered);
    expect(output).toContain("s: decline &");
    expect(output).toContain("stop");
    expect(output).toContain("n/esc: deny");
  });
});

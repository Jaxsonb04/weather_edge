// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { slotAt, useScrub } from "./useScrub";

afterEach(cleanup);

function Plot() {
  const [index, setIndex] = useState(9);
  const { active, props } = useScrub({ count: 10, index, onChange: setIndex, layout: "points" });
  return <div {...props} data-active={active} />;
}

describe("chart scrubbing", () => {
  it("finds the item under the pointer and stays inside the plot", () => {
    expect(slotAt(0.49, 3, "points")).toBe(1);
    expect(slotAt(0.1, 3, "points")).toBe(0);
    expect(slotAt(0.34, 3, "bands")).toBe(1);
    expect(slotAt(1, 3, "bands")).toBe(2);
    expect(slotAt(-0.2, 3, "points")).toBe(0);
  });

  it("moves by day, by week and to the ends from the keyboard, without leaving the range", () => {
    render(<Plot />);
    const slider = screen.getByRole("slider");
    const press = (key: string) => {
      fireEvent.keyDown(slider, { key });
      return slider.getAttribute("aria-valuenow");
    };
    expect(press("ArrowRight")).toBe("10");
    expect(press("ArrowLeft")).toBe("9");
    expect(press("PageDown")).toBe("2");
    expect(press("PageDown")).toBe("1");
    expect(press("End")).toBe("10");
    expect(press("Home")).toBe("1");
    expect(slider.dataset.active).toBe("true");
    fireEvent.blur(slider);
    expect(slider.dataset.active).toBe("false");
  });
});

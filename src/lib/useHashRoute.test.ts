import { renderHook } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useHashRoute } from "./useHashRoute";

afterEach(() => { window.location.hash = ""; });

it.each([["", "story"], ["#/unknown", "story"], ["#/story/trouble", "story"], ["#/overview", "overview"], ["#/lab/m1", "lab"]])(
  "opens %s on %s", (hash, route) => {
    window.location.hash = hash;
    expect(renderHook(() => useHashRoute()).result.current.route).toBe(route);
  },
);

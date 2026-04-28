import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("merges classes and removes conflicting tailwind utilities", () => {
    expect(cn("p-2", "text-sm", "p-4")).toBe("text-sm p-4");
  });

  it("ignores falsey values", () => {
    const hiddenClass = undefined;
    expect(cn("block", hiddenClass, undefined, null, "mt-2")).toBe("block mt-2");
  });
});

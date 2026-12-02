import { test, expect } from "@playwright/test";
import {
  formatViolationSummaries,
  scanForAccessibilityIssues,
} from "./customAxeBuilder";

test.describe("homepage", () => {
  test("should not have any automatically detectable accessibility issues", async ({
    page,
  }, testInfo) => {
    await page.goto("/");

    // Autonomous approach to scan for accessibility issues
    // await scanForAccessibilityIssues({
    //   page,
    //   testInfo,
    // });

    const {
      violations: { customViolations },
    } = await scanForAccessibilityIssues({
      page,
      testInfo,
    });

    expect
      .soft(
        formatViolationSummaries(customViolations),
        "Custom accessibility-policy violations",
      )
      .toEqual([]);
  });
});

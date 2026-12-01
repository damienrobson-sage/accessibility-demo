import { test, expect } from "@playwright/test";
import { scanForAccessibilityIssues } from "./customAxeBuilder";

test.describe("homepage", () => {
  test("should not have any automatically detectable accessibility issues", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    await scanForAccessibilityIssues({
      page,
      testInfo,
    });

    // Alternative approach if further handling of issues or test output is needed
    //
    // const {
    //   results,
    //   violations: { customViolations, standardViolations },
    // } = await scanForAccessibilityIssues({
    //   page,
    //   testInfo,
    // });
  });
});

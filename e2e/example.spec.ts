import { test, expect } from "@playwright/test";
import { scanForAccessibilityIssues } from "./customAxeBuilder";

test.describe("homepage", () => {
  test("should not have any automatically detectable accessibility issues", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    const accessibilityScanResults = await scanForAccessibilityIssues(page);

    const customViolations = accessibilityScanResults.violations.filter(
      (violation) => violation.tags.includes("org-a11y-policy"),
    );
    const standardViolations = accessibilityScanResults.violations.filter(
      (violation) => !violation.tags.includes("org-a11y-policy"),
    );

    await testInfo.attach("Standard axe-rule violations", {
      body: Buffer.from(JSON.stringify(standardViolations, null, 2)),
      contentType: "application/json",
    });

    await testInfo.attach("Custom axe-rule violations", {
      body: Buffer.from(JSON.stringify(customViolations, null, 2)),
      contentType: "application/json",
    });

    expect
      .soft(customViolations, "Custom accessibility-policy violations")
      .toEqual([]);

    expect.soft(standardViolations, "Standard axe-rule violations").toEqual([]);
  });
});

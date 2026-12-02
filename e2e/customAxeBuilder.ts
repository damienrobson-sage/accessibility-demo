import axe, { AxeResults } from "axe-core";
import AxeBuilder from "@axe-core/playwright";
import { type Page, type Locator, type TestInfo } from "@playwright/test";
import { customRuleConfig, ORG_A11Y_POLICY_TAG } from "./custom-rules";

interface ScanForAccessibilityIssuesOptions {
  /**
   * The Playwright page object to scan for accessibility issues.
   */
  page: Page;
  /**
   * The Playwright locator object to scan for accessibility issues within a specific element.
   */
  locator?: Locator;
  /**
   * The Playwright TestInfo object to attach accessibility scan results.
   */
  testInfo?: TestInfo;
  /**
   * Whether to show standard axe-rule violations in the test attachments.
   */
  showStandardIssues?: boolean;
  /**
   * Whether to show custom axe-rule violations in the test attachments.
   */
  showCustomIssues?: boolean;
  /**
   * Whether to show custom warnings in the console and test annotations.
   */
  showWarnings?: boolean;

  /**
   * The CSS selectors to include in the accessibility scan.
   */
  includes?: string[];
  /**
   * The CSS selectors to exclude from the accessibility scan.
   */
  excludes?: string[];
}

/**
 * The return type of the scanForAccessibilityIssues function.
 */
interface ScanReturn {
  results: AxeResults;
  violations: {
    customViolations: axe.Result[];
    customWarnings: axe.Result[];
    standardViolations: axe.Result[];
    allOrgViolations: axe.Result[];
  };
}

type ScanForAccessibilityIssuesReturn = Promise<ScanReturn>;

/**
 * Waits for all animations on the given locator to finish.
 * @param locator The Playwright locator object to wait for animations to end.
 * @param timeoutMs The maximum time to wait for animations to finish, in milliseconds. Defaults to 5000ms.
 * @param scanSubtree Whether to scan the subtree of the element for animations.
 */
export const waitForAnimationEnd = (
  locator: Locator,
  timeoutMs = 5000,
  scanSubtree = false,
) =>
  locator.evaluate(
    async (
      element: SVGElement | HTMLElement,
      { ms, scanSubtree }: { ms: number; scanSubtree: boolean },
    ) => {
      const animations = element
        .getAnimations({ subtree: scanSubtree })
        .filter(
          (animation) => animation.effect?.getTiming().iterations !== Infinity,
        );

      await Promise.race([
        Promise.all(
          animations.map((animation) =>
            animation.finished.catch(() => undefined),
          ),
        ),
        new Promise<never>((_, reject) => {
          setTimeout(
            () => reject(new Error(`Animations did not finish within ${ms}ms`)),
            ms,
          );
        }),
      ]);
    },
    { ms: timeoutMs, scanSubtree },
  );

// Any external helper functions for the browser context can be added here (raw JavaScript to be passed to evaluate functions in the browser)
const browserHelpersSource = ``;

// Serialize custom checks for axe-core configuration
const serializedChecks = customRuleConfig.checks
  .map(
    (check) =>
      `{ id: ${JSON.stringify(check.id)}, evaluate: ${(check.evaluate as () => unknown).toString()}, metadata: ${JSON.stringify(check.metadata)} }`,
  )
  .join(",");

// Combine the default axe-core source with the serialized custom rules and configuration
const axeSourceWithCustomRules = [
  axe.source,
  browserHelpersSource,
  `axe.configure({ checks: [${serializedChecks}], rules: ${JSON.stringify(customRuleConfig.rules)} });`,
].join("\n");

/**
 * Formats the violation summaries for easier readability.
 * @param violations The array of axe-core violation results to format.
 * @returns An array of formatted violation summaries.
 */
export const formatViolationSummaries = (violations: axe.Result[]) =>
  violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.map((n) => ({
      target: n.target,
      failureSummary: n.failureSummary,
    })),
  }));

/**
 * Scans the given page or locator for accessibility issues using axe-core with custom rules.
 * @param {Object} options The options for scanning accessibility issues.
 * @param {Page} options.page The Playwright page object to scan.
 * @param {Locator} [options.locator] The locator for the element to scan. If not provided, the entire page is scanned.
 * @param {TestInfo} [options.testInfo] The Playwright test info object.
 * @param {boolean} [options.showStandardIssues=true] Whether to show standard accessibility issues.
 * @param {boolean} [options.showCustomIssues=true] Whether to show custom accessibility issues.
 * @param {boolean} [options.showWarnings=true] Whether to show warnings.
 * @param {string[]} [options.includes] CSS selectors to include in the scan.
 * @param {string[]} [options.excludes] CSS selectors to exclude from the scan.
 *
 * @returns {ScanForAccessibilityIssuesReturn} An object containing the scan results and categorised violations.
 *
 * @example Autonomous usage of the scanForAccessibilityIssues function.
 * ```typescript
 * await scanForAccessibilityIssues({ page });
 * ```
 *
 * @example Custom handling of scan results.
 * ```typescript
 * const { results, violations } = await scanForAccessibilityIssues({ page });
 * console.log(results); // Typical axe response output
 * console.log(violations.customViolations); // Errors from custom rules
 * console.log(violations.customWarnings); // Warnings from custom rules
 * console.log(violations.standardViolations); // Standard accessibility violations
 * console.log(violations.allOrgViolations); // All violations tagged with the organisation's accessibility policy tag
 * ```
 */
export const scanForAccessibilityIssues = async ({
  page,
  locator = undefined,
  testInfo = undefined,
  showStandardIssues = true,
  showCustomIssues = true,
  showWarnings = true,
  includes = undefined,
  excludes = undefined,
}: ScanForAccessibilityIssuesOptions): ScanForAccessibilityIssuesReturn => {
  // If a locator is provided, wait for it to be visible and for any animations to finish.
  if (locator) {
    await locator.waitFor();
    await waitForAnimationEnd(locator);
  }

  // Instance a new runner for the accessibility scan using axe-core with custom rules.
  const runner = new AxeBuilder({
    page,
    axeSource: axeSourceWithCustomRules,
  })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
      // Include rules tagged with the organisation's accessibility policy tag
      ORG_A11Y_POLICY_TAG,
    ])
    // Disable specific rules that are not relevant for the accessibility scan, or have yet to be discussed.
    .disableRules([]);

  // Include CSS selectors for the accessibility scan based on the provided options.
  if (includes) {
    includes.forEach((selector) => runner.include(selector));
  }

  // Exclude CSS selectors for the accessibility scan based on the provided options.
  if (excludes) {
    excludes.forEach((selector) => runner.exclude(selector));
  }

  // Scan the page for accessibility issues using axe-core with custom rules.
  const results = await runner.analyze();

  // Categorise the violations into custom policy violations, custom warnings, and standard violations.
  const allOrgViolations = results.violations.filter((violation) =>
    violation.tags.includes(ORG_A11Y_POLICY_TAG),
  );

  // Violations according to custom rules
  const customViolations = results.violations.filter(
    (violation) =>
      violation.tags.includes(ORG_A11Y_POLICY_TAG) &&
      violation.impact !== "minor",
  );

  // Warnings according to custom rules
  const customWarnings = results.violations.filter(
    (violation) =>
      violation.tags.includes(ORG_A11Y_POLICY_TAG) &&
      violation.impact === "minor",
  );

  // Standard violations according to default axe-core rules
  const standardViolations = results.violations.filter(
    (violation) => !violation.tags.includes(ORG_A11Y_POLICY_TAG),
  );

  // Log the categorised violations for debugging purposes.
  if (testInfo) {
    // Attach the raw results to the test info for reference.
    await testInfo.attach("Raw accessibility scan results", {
      body: Buffer.from(JSON.stringify(results, null, 2)),
      contentType: "application/json",
    });

    // Attach the standard violations to the test info for reference.
    if (showStandardIssues) {
      await testInfo.attach("Standard axe-rule violations", {
        body: Buffer.from(JSON.stringify(standardViolations, null, 2)),
        contentType: "application/json",
      });
    }

    // Attach the custom violations to the test info for reference.
    if (showCustomIssues) {
      await testInfo.attach("Custom axe-rule violations", {
        body: Buffer.from(JSON.stringify(customViolations, null, 2)),
        contentType: "application/json",
      });
    }
  }

  // Log the custom warnings for debugging purposes.
  if (showWarnings) {
    for (const violation of allOrgViolations) {
      const description = `${violation.id}: ${violation.help} (${violation.nodes.length} element(s))`;
      console.warn(`[a11y violation warning] ${description}`);
      // Add the custom warning to the test info annotations.
      testInfo?.annotations.push({ type: "warning", description });
    }
  }

  // Return raw results and categorised violations.
  return {
    results,
    violations: {
      allOrgViolations,
      customViolations,
      standardViolations,
      customWarnings,
    },
  };
};

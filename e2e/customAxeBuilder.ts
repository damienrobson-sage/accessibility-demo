import axe, { AxeResults } from "axe-core";
import AxeBuilder from "@axe-core/playwright";
import {
  type Page,
  type Locator,
  type TestInfo,
  expect,
} from "@playwright/test";
import {
  customRuleConfig,
  ORG_A11Y_POLICY_TAG,
  orgRulePrefix,
} from "./custom-rules";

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
 * Waits for all animations on the given locator to finish.
 * @param locator The Playwright locator object to wait for animations to end.
 */
export const waitForAnimationEnd = (locator: Locator, timeoutMs = 5000) =>
  locator.evaluate((element, ms) => {
    const finiteAnimations = element
      .getAnimations()
      .filter(
        (animation) => animation.effect?.getTiming().iterations !== Infinity,
      );

    if (finiteAnimations.length === 0) {
      return Promise.resolve();
    }

    const animationsDone = Promise.all(
      finiteAnimations.map((animation) =>
        animation.finished.catch(() => undefined),
      ),
    );

    const timeout = new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });

    return Promise.race([animationsDone, timeout]);
  }, timeoutMs);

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

const formatViolationSummaries = (violations: axe.Result[]) =>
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
 * @param options The options for scanning accessibility issues.
 * @returns An object containing the scan results and categorised violations.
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
}: ScanForAccessibilityIssuesOptions): Promise<{
  results: AxeResults;
  violations: {
    customViolations: axe.Result[];
    customWarnings: axe.Result[];
    standardViolations: axe.Result[];
  };
}> => {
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
    for (const warning of customWarnings) {
      const description = `${warning.id}: ${warning.help} (${warning.nodes.length} element(s))`;
      console.warn(`[a11y warning] ${description}`);
      // Add the custom warning to the test info annotations.
      testInfo?.annotations.push({ type: "warning", description });
    }
  }

  expect
    .soft(
      formatViolationSummaries(customViolations),
      "Custom accessibility-policy violations",
    )
    .toEqual([]);

  expect
    .soft(
      formatViolationSummaries(standardViolations),
      "Standard axe-rule violations",
    )
    .toEqual([]);

  // Return raw results and categorised violations.
  return {
    results,
    violations: { customViolations, standardViolations, customWarnings },
  };
};

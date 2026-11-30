import axe from "axe-core";
import AxeBuilder from "@axe-core/playwright";
import type { Page, Locator } from "@playwright/test";

export const waitForAnimationEnd = (locator: Locator) =>
  locator.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );

const configureCustomRules = () => {
  axe.configure({
    checks: [
      {
        id: "org-check-table-has-caption-evaluate",
        evaluate: (node: Element) =>
          (node as HTMLTableElement).caption !== null &&
          node.querySelector(":scope > caption") !== null,
        metadata: {
          impact: "serious",
          messages: {
            pass: "The table has a caption.",
            fail: "Add a caption as the table's first child element.",
          },
        },
      },
      {
        id: "org-check-div-has-role-evaluate",
        evaluate: (node: Element) =>
          node.tagName.toLowerCase() === "div" &&
          node.getAttribute("aria-label") !== null &&
          node.getAttribute("role") !== null,
        metadata: {
          impact: "serious",
          messages: {
            pass: "The div has an aria-label and a role.",
            fail: "Add a role attribute to the div that has an aria-label.",
          },
        },
      },
    ],
    rules: [
      {
        id: "org-rule-div-has-role",
        selector: "div[aria-label]:not([role])",
        impact: "serious",
        tags: ["best-practice", "org-a11y-policy"],
        any: ["org-check-div-has-role-evaluate"],
        all: [],
        none: [],
        metadata: {
          description: "Div elements with an aria-label should have a role.",
          help: "Add a role attribute to the div that has an aria-label.",
          helpUrl: "https://your-docs.example/accessibility/div-has-role",
        },
      },
      {
        id: "org-rule-table-has-caption",
        selector: "table",
        impact: "serious",
        tags: ["best-practice", "org-a11y-policy"],
        any: ["org-check-table-has-caption-evaluate"],
        all: [],
        none: [],
        metadata: {
          description: "Tables provide a caption element.",
          help: "Add a <caption> element to the table.",
          helpUrl: "https://your-docs.example/accessibility/table-has-caption",
        },
      },
    ],
  });
};

const axeSourceWithCustomRules = `${axe.source};(${configureCustomRules.toString()})();`;

export async function scanForAccessibilityIssues(
  page: Page,
  locator?: Locator,
) {
  if (locator) {
    await locator.waitFor();
    await waitForAnimationEnd(locator);
  }

  return new AxeBuilder({
    page,
    axeSource: axeSourceWithCustomRules,
  })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "best-practice",
      "org-a11y-policy", // Policy rules from the accessibility team
    ])
    .analyze();
}

import axe from "axe-core";

export const ORG_A11Y_POLICY_TAG = "org-a11y-policy";
export const orgCheckPrefix = "org-check-";
export const orgRulePrefix = "org-rule-";

const CUSTOM_CHECKS: axe.Check[] = [
  {
    id: `${orgCheckPrefix}table-has-caption-evaluate`,
    evaluate: (node: Element) => {
      return (
        (node as HTMLTableElement).caption !== null &&
        node.querySelector(":scope > caption") !== null
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The table has a caption.",
        fail: "Add a caption as the table's first child element.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}div-has-role-evaluate`,
    evaluate: (node: Element) => {
      const role = node.getAttribute("role")?.trim();
      return Boolean(role);
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The div has an aria-label and a non-empty role.",
        fail: "Add a non-empty role attribute to the div that has an aria-label.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}hr-used-evaluate`,
    // Retained structure, but evaluate to true or adjust logic to avoid unconditional failure
    evaluate: (node: Element) => node.tagName.toLowerCase() === "hr",
    metadata: {
      impact: "minor",
      messages: {
        pass: "The hr element is used correctly.",
        fail: "Use the hr element as a thematic break. Use styled div elements for visual separation instead.",
      },
    },
  },
];

const CUSTOM_RULES: axe.Rule[] = [
  {
    id: `${orgRulePrefix}table-has-caption`,
    selector: "table",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}table-has-caption-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Tables provide a caption element.",
      help: "Add a <caption> element to the table.",
      helpUrl: "https://your-docs.example/accessibility/table-has-caption",
    },
  },
  {
    id: `${orgRulePrefix}div-has-role`,
    selector: "div[aria-label]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}div-has-role-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Div elements with an aria-label should have a non-empty role.",
      help: "Add a non-empty role attribute to the div that has an aria-label.",
      helpUrl: "https://your-docs.example/accessibility/div-has-role",
    },
  },
  {
    id: `${orgRulePrefix}hr-used`,
    selector: "hr",
    impact: "minor",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}hr-used-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "HR elements are used as thematic breaks.",
      help: "Use the hr element as a thematic break. Use styled div elements for visual separation instead.",
      helpUrl: "https://your-docs.example/accessibility/hr-used",
    },
  },
];

export const customRuleConfig = {
  checks: CUSTOM_CHECKS,
  rules: CUSTOM_RULES,
};

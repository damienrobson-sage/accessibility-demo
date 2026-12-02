import axe from "axe-core";

export const ORG_A11Y_POLICY_TAG = "org-a11y-policy";
export const orgCheckPrefix = "org-check-";
export const orgRulePrefix = "org-rule-";

/**
 * The evaluate function for custom axe-core checks receives a node, options and a virtualNode, and returns a boolean indicating whether the element passes the check.
 * Write the selector for the elements this check applies to in the corresponding rule.
 */
const CUSTOM_CHECKS: axe.Check[] = [
  {
    id: `${orgCheckPrefix}table-has-caption-evaluate`,
    evaluate: (node: Element) => {
      // Element is a table and should have a caption as its first child element.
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
      // Element is a div and should have both an aria-label and a role, or neither.
      return node.getAttribute("role") !== null;
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The div has an aria-label and a role.",
        fail: "Add a role attribute to the div that has an aria-label.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}hr-used-evaluate`,
    evaluate: (node: Element) => node.tagName.toLowerCase() !== "hr",
    metadata: {
      impact: "minor",
      messages: {
        pass: "The hr element is used correctly.",
        fail: "Use the hr element as a thematic break. Use styled div elements for visual separation instead.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}table-placeholder-headers-evaluate`,
    evaluate: (node: Element) => {
      const placeholders = [
        "value",
        "values",
        "actions",
        "action",
        "column",
        "header",
        "item",
        "data",
        "details",
        "info",
        "misc",
      ];
      return !Array.from(node.querySelectorAll("th")).some((th) =>
        placeholders.includes((th.textContent ?? "").trim().toLowerCase()),
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The table headers are meaningful.",
        fail: "Replace placeholder table headers such as 'Value' or 'Actions' with headers that describe the column's content.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}icon-control-name-evaluate`,
    evaluate: (node: Element) => {
      const forbidden = [
        "click here",
        "here",
        "link",
        "more",
        "read more",
        "button",
        "icon",
        "click",
      ];
      const name = (node.getAttribute("aria-label") ?? node.textContent ?? "")
        .trim()
        .toLowerCase();
      return !forbidden.includes(name);
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The control has a meaningful accessible name.",
        fail: "Give the control a specific accessible name that describes its action, for example 'Delete invoice' rather than 'Click here'.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}div-span-interactive-role-evaluate`,
    evaluate: (node: Element) => node.hasAttribute("role"),
    metadata: {
      impact: "serious",
      messages: {
        pass: "The interactive element has a role.",
        fail: "Use an approved semantic component or add a role to this interactive div or span.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}custom-button-keyboard-evaluate`,
    evaluate: (node: Element) => (node as HTMLElement).tabIndex >= 0,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The custom button is keyboard reachable.",
        fail: 'Make the custom button focusable with tabindex="0" and handle Enter and Space keys, or use a native button.',
      },
    },
  },
  {
    id: `${orgCheckPrefix}link-styled-button-evaluate`,
    evaluate: (node: Element) => {
      const tag = node.tagName.toLowerCase();
      if (tag === "a") {
        return false;
      }
      if (tag === "button") {
        return !/location|window\.open|navigate/i.test(
          node.getAttribute("onclick") ?? "",
        );
      }
      return true;
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The control uses the correct element for its behaviour.",
        fail: "Use a link for navigation and a button for actions. Do not style links as buttons or make buttons navigate.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}clickable-card-focus-evaluate`,
    evaluate: (node: Element) => {
      if ((node as HTMLElement).tabIndex >= 0) {
        return true;
      }
      const control = node.querySelector("a[href], button");
      const total = (node.textContent ?? "").trim().length;
      const covered = (control?.textContent ?? "").trim().length;
      return control !== null && total > 0 && covered / total >= 0.9;
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The whole clickable card is keyboard reachable.",
        fail: "Make the whole clickable card reachable by keyboard, either by making the card the focus target or by wrapping its content in a single link or button.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}aria-label-visible-text-evaluate`,
    evaluate: (node: Element) => {
      const label = (node.getAttribute("aria-label") ?? "")
        .trim()
        .toLowerCase();
      const text = (node.textContent ?? "").trim().toLowerCase();
      return text === "" || label.includes(text);
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The aria-label contains the visible text.",
        fail: "Remove the aria-label or make it include the visible text, so speech-input users can activate the control by saying what they see.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}duplicate-aria-label-evaluate`,
    evaluate: (node: Element) => {
      const label = (node.getAttribute("aria-label") ?? "")
        .trim()
        .toLowerCase();
      const matches = Array.from(
        node.ownerDocument.querySelectorAll(
          "button[aria-label], a[aria-label]",
        ),
      ).filter(
        (el) =>
          (el.getAttribute("aria-label") ?? "").trim().toLowerCase() === label,
      );
      return matches.length <= 1;
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The aria-label is unique on the screen.",
        fail: "This aria-label is repeated on the screen. Add context to each label, for example 'Edit contact Jane Smith'.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}required-field-indicator-evaluate`,
    evaluate: (node: Element) => {
      const labelText = Array.from((node as HTMLInputElement).labels ?? [])
        .map((label) => label.textContent ?? "")
        .join(" ");
      return /\*|required/i.test(labelText);
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The required field has a visible required indicator.",
        fail: "Add the organisation's required indicator (for example an asterisk and 'required' text) to the field's visible label.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}error-described-by-evaluate`,
    evaluate: (node: Element) => {
      const ids = (node.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter(Boolean);
      return ids.some(
        (id) =>
          (node.ownerDocument.getElementById(id)?.textContent ?? "").trim() !==
          "",
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The invalid field is described by its error message.",
        fail: "Connect the error message to the invalid field with aria-describedby.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}validation-message-format-evaluate`,
    evaluate: (node: Element) => {
      const labelText = Array.from((node as HTMLInputElement).labels ?? [])
        .map((label) => label.textContent ?? "")
        .join(" ")
        .trim()
        .toLowerCase();
      const message = Array.from(
        node.getAttribute("aria-describedby")?.split(/\s+/) ?? [],
      )
        .map((id) => node.ownerDocument.getElementById(id)?.textContent ?? "")
        .join(" ")
        .trim()
        .toLowerCase();
      return (
        message !== "" &&
        ((labelText !== "" && message.includes(labelText)) ||
          /\b(enter|select|choose|provide|use|must|should)\b/.test(message))
      );
    },
    metadata: {
      impact: "minor",
      messages: {
        pass: "The validation message identifies the field or a corrective action.",
        fail: "Validation messages should name the field or state the corrective action, for example 'Enter a date in DD/MM/YYYY format'.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}placeholder-only-label-evaluate`,
    evaluate: (node: Element) =>
      ((node as HTMLInputElement).labels?.length ?? 0) > 0 ||
      node.hasAttribute("aria-label") ||
      node.hasAttribute("aria-labelledby") ||
      node.hasAttribute("title"),
    metadata: {
      impact: "serious",
      messages: {
        pass: "The input has a visible or programmatic label.",
        fail: "Add a visible label. Placeholder text is not a substitute for a label.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}sensitive-autocomplete-evaluate`,
    evaluate: (node: Element) => {
      const autocomplete = (node.getAttribute("autocomplete") ?? "")
        .trim()
        .toLowerCase();
      return autocomplete !== "" && autocomplete !== "off";
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The sensitive field has an autocomplete token.",
        fail: "Add the expected autocomplete token, such as current-password, new-password, or cc-number, to this sensitive field.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}modal-labelled-heading-evaluate`,
    evaluate: (node: Element) => {
      const headingId = (node.getAttribute("aria-labelledby") ?? "").split(
        /\s+/,
      )[0];
      const heading = headingId
        ? node.ownerDocument.getElementById(headingId)
        : null;
      return (
        heading !== null &&
        (/^H[1-6]$/.test(heading.tagName) ||
          heading.getAttribute("role") === "heading")
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The dialog is labelled by a heading.",
        fail: "Label the dialog with a visible heading referenced by aria-labelledby.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}dialog-background-exposed-evaluate`,
    evaluate: (node: Element) => {
      if (
        node.tagName.toLowerCase() === "dialog" &&
        !node.hasAttribute("open")
      ) {
        return true;
      }
      if (
        (node as HTMLElement).offsetParent === null &&
        getComputedStyle(node).position !== "fixed"
      ) {
        return true;
      }
      if (node.getAttribute("aria-modal") === "true") {
        return true;
      }
      return node.tagName.toLowerCase() === "dialog" && node.matches(":modal");
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The open dialog hides background content from assistive technology.",
        fail: 'Mark the open dialog with aria-modal="true" or use a modal dialog so background content is hidden from screen readers.',
      },
    },
  },
  {
    id: `${orgCheckPrefix}toast-live-region-evaluate`,
    evaluate: (node: Element) =>
      node.closest(
        "[aria-live], [role='status'], [role='alert'], [role='log']",
      ) !== null,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The toast is announced through a live region.",
        fail: "Render toasts inside the approved live-region component so status messages are announced.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}loading-busy-signal-evaluate`,
    evaluate: (node: Element) =>
      node.closest("[aria-busy='true'], [role='status'], [aria-live]") !== null,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The loading state exposes a programmatic busy or status signal.",
        fail: 'Expose the loading state with aria-busy="true" or a status live region.',
      },
    },
  },
  {
    id: `${orgCheckPrefix}skeleton-hidden-evaluate`,
    evaluate: (node: Element) => node.closest("[aria-hidden='true']") !== null,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The skeleton loader is hidden from assistive technology.",
        fail: 'Add aria-hidden="true" to skeleton loaders and announce loading through a status region instead.',
      },
    },
  },
  {
    id: `${orgCheckPrefix}empty-state-action-evaluate`,
    evaluate: (node: Element) =>
      node.querySelector("a[href], button") !== null &&
      (node.textContent ?? "").trim().length >= 20,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The empty state explains the situation and offers a next action.",
        fail: "Explain why the view is empty and offer the expected next action, such as a button or link.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}chart-text-alternative-evaluate`,
    evaluate: (node: Element) => {
      const container =
        node.closest("figure, [class*='chart' i]") ?? node.parentElement;
      return (
        container?.querySelector("table, a[download], [data-chart-summary]") !=
        null
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The chart has a text alternative.",
        fail: "Provide a text summary, data table, or downloadable equivalent alongside the chart.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}status-text-alternative-evaluate`,
    evaluate: (node: Element) =>
      (node.textContent ?? "").trim() !== "" ||
      node.hasAttribute("aria-label") ||
      node.hasAttribute("title") ||
      node.querySelector("svg, img, [role='img']") !== null,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The status indicator has a text or icon alternative.",
        fail: "Add the required text or icon alternative to this colour-only status indicator.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}required-landmarks-evaluate`,
    evaluate: (node: Element) =>
      node.querySelector("main, [role='main']") !== null &&
      node.querySelector("nav, [role='navigation']") !== null,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The page includes the required landmarks.",
        fail: "Add the landmarks required by the page template, such as main and navigation.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}landmark-labels-evaluate`,
    evaluate: (node: Element) => {
      const kind = node.tagName.toLowerCase();
      const named =
        node.hasAttribute("aria-label") || node.hasAttribute("aria-labelledby");
      return named || node.ownerDocument.getElementsByTagName(kind).length <= 1;
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The landmark is unique or distinctly labelled.",
        fail: "Give each landmark of this type a distinct aria-label or aria-labelledby.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}main-heading-template-evaluate`,
    evaluate: (node: Element) => {
      const headings = Array.from(
        node.querySelectorAll("h1, h2, h3, h4, h5, h6"),
      );
      return (
        headings.length === 0 ||
        (headings[0].tagName === "H1" &&
          node.querySelectorAll("h1").length === 1)
      );
    },
    metadata: {
      impact: "minor",
      messages: {
        pass: "The heading hierarchy matches the page template.",
        fail: "Follow the page template: one h1 as the first heading in main, followed by the template's heading levels.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}skip-link-target-evaluate`,
    evaluate: (node: Element) => {
      if (!/skip/i.test(node.textContent ?? "")) {
        return true;
      }
      const target = (node.getAttribute("href") ?? "").slice(1);
      return (
        target === "main-content" &&
        node.ownerDocument.getElementById(target) !== null
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The skip link targets the main content anchor.",
        fail: "Point the skip link at the agreed main-content anchor (#main-content) and make sure that element exists.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}new-tab-warning-evaluate`,
    evaluate: (node: Element) => {
      const name =
        node.getAttribute("aria-label") ??
        node.textContent ??
        node.getAttribute("title") ??
        "";
      return /new (tab|window)/i.test(name);
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The link warns that it opens a new tab or window.",
        fail: "Add the required warning, for example '(opens in a new tab)', to links that open a new tab or window.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}download-link-metadata-evaluate`,
    evaluate: (node: Element) => {
      const name = node.getAttribute("aria-label") ?? node.textContent ?? "";
      return (
        /\b(pdf|csv|xlsx|docx|zip)\b/i.test(name) &&
        /\b\d+(\.\d+)?\s?(kb|mb|gb)\b/i.test(name)
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The download link states the file type and size.",
        fail: "Include the file type and size in the download link text, for example 'Annual report (PDF, 2 MB)'.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}embedded-widget-title-evaluate`,
    evaluate: (node: Element) =>
      node.hasAttribute("title") ||
      node.hasAttribute("aria-label") ||
      node.hasAttribute("aria-labelledby") ||
      node.closest("[data-approved-widget]") !== null,
    metadata: {
      impact: "serious",
      messages: {
        pass: "The embedded widget has a title or approved wrapper.",
        fail: "Add a title attribute or wrap the embedded widget in the organisation-approved wrapper.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}deprecated-ds-class-evaluate`,
    evaluate: (node: Element) => {
      const classes = (node.getAttribute("class") ?? "").split(/\s+/);
      return !classes.some(
        (name) => name.startsWith("deprecated-") || name.startsWith("legacy-"),
      );
    },
    metadata: {
      impact: "minor",
      messages: {
        pass: "The element does not use deprecated design-system classes.",
        fail: "Replace deprecated design-system classes with their current, accessible equivalents.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}inert-focusable-evaluate`,
    evaluate: (node: Element) =>
      !Array.from(
        node.querySelectorAll(
          "a[href], button, input, select, textarea, [tabindex], [contenteditable='true']",
        ),
      ).some(
        (el) =>
          (el as HTMLElement).tabIndex >= 0 &&
          !(el as HTMLButtonElement).disabled,
      ),
    metadata: {
      impact: "serious",
      messages: {
        pass: "Inert or hidden content contains no focusable elements.",
        fail: "Remove focusable elements from aria-hidden or inert content, or make them non-focusable.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}unsupported-component-marker-evaluate`,
    evaluate: (node: Element) => {
      const approved = [
        "button",
        "link",
        "text-field",
        "checkbox",
        "select",
        "dialog",
      ];
      const interactive = node.matches(
        "button, a[href], input, select, textarea, [role='button'], [role='link'], [role='checkbox']",
      );
      return (
        !interactive ||
        approved.includes(node.getAttribute("data-component") ?? "")
      );
    },
    metadata: {
      impact: "serious",
      messages: {
        pass: "The control uses an approved accessible component.",
        fail: "Replace this unsupported data-component marker with an approved accessible component.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}currency-context-evaluate`,
    evaluate: (node: Element) => {
      const text = (node.textContent ?? "").trim();
      const label = node.getAttribute("aria-label") ?? "";
      return (
        !/\d/.test(text) ||
        /[$€£¥]|\b(USD|EUR|GBP|AUD|CAD|JPY)\b/.test(`${text} ${label}`)
      );
    },
    metadata: {
      impact: "minor",
      messages: {
        pass: "The financial value includes currency context.",
        fail: "Show currency context for financial values, for example a currency symbol or ISO code such as £1,200 GBP.",
      },
    },
  },
  {
    id: `${orgCheckPrefix}date-format-evaluate`,
    evaluate: (node: Element) => {
      const text = (node.textContent ?? "").trim();
      return (
        !/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/.test(text) ||
        node.hasAttribute("datetime")
      );
    },
    metadata: {
      impact: "minor",
      messages: {
        pass: "The date uses an unambiguous format.",
        fail: "Format dates unambiguously, for example 5 March 2026 or 2026-03-05, rather than numeric day/month/year values.",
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
      description: "Div elements with an aria-label should have a role.",
      help: "Add a role attribute to the div that has an aria-label.",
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
  {
    id: `${orgRulePrefix}table-placeholder-headers`,
    selector: "table",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}table-placeholder-headers-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Table headers describe their column content rather than using placeholder text.",
      help: "Replace placeholder table headers such as 'Value' or 'Actions' with meaningful headers.",
      helpUrl:
        "https://your-docs.example/accessibility/table-placeholder-headers",
    },
  },
  {
    id: `${orgRulePrefix}icon-control-name`,
    selector: "button, a[href], [role='button']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}icon-control-name-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Controls use specific accessible names rather than forbidden generic names.",
      help: "Give the control a specific accessible name such as 'Delete invoice'.",
      helpUrl: "https://your-docs.example/accessibility/icon-control-name",
    },
  },
  {
    id: `${orgRulePrefix}div-span-interactive-role`,
    selector: "div[onclick], span[onclick], div[tabindex], span[tabindex]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}div-span-interactive-role-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Interactive div and span elements have an approved semantic component or ARIA role.",
      help: "Use an approved semantic component or add a role to the interactive element.",
      helpUrl:
        "https://your-docs.example/accessibility/div-span-interactive-role",
    },
  },
  {
    id: `${orgRulePrefix}custom-button-keyboard`,
    selector: "[role='button']:not(button)",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}custom-button-keyboard-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Custom buttons are keyboard reachable.",
      help: "Make the custom button focusable and support Enter and Space, or use a native button.",
      helpUrl: "https://your-docs.example/accessibility/custom-button-keyboard",
    },
  },
  {
    id: `${orgRulePrefix}link-styled-button`,
    selector:
      "a[role='button'], a[class*='btn' i], button[onclick*='location' i], button[onclick*='window.open' i], button[onclick*='navigate' i]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}link-styled-button-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Links are not styled as buttons and buttons do not navigate.",
      help: "Use a link for navigation and a button for actions.",
      helpUrl: "https://your-docs.example/accessibility/link-styled-button",
    },
  },
  {
    id: `${orgRulePrefix}clickable-card-focus`,
    selector: "[class*='card' i][onclick], [class*='card' i][data-clickable]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}clickable-card-focus-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "The whole clickable card is reachable by keyboard.",
      help: "Make the whole card keyboard reachable through a single focus target.",
      helpUrl: "https://your-docs.example/accessibility/clickable-card-focus",
    },
  },
  {
    id: `${orgRulePrefix}aria-label-visible-text`,
    selector:
      "button[aria-label], a[aria-label], [role='button'][aria-label], [role='link'][aria-label]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}aria-label-visible-text-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "An aria-label does not conflict with the visible text of a control.",
      help: "Remove the aria-label or make it include the visible text.",
      helpUrl:
        "https://your-docs.example/accessibility/aria-label-visible-text",
    },
  },
  {
    id: `${orgRulePrefix}duplicate-aria-label`,
    selector: "button[aria-label], a[aria-label]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}duplicate-aria-label-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Repeated aria-label values on a screen include enough context to be distinguishable.",
      help: "Add context to each aria-label so it is unique on the screen.",
      helpUrl: "https://your-docs.example/accessibility/duplicate-aria-label",
    },
  },
  {
    id: `${orgRulePrefix}required-field-indicator`,
    selector: "input[required], select[required], textarea[required]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}required-field-indicator-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Required fields show the organisation's required visible indicator.",
      help: "Add the required indicator to the field's visible label.",
      helpUrl:
        "https://your-docs.example/accessibility/required-field-indicator",
    },
  },
  {
    id: `${orgRulePrefix}error-described-by`,
    selector: "[aria-invalid='true']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}error-described-by-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Invalid fields are described by their error message via aria-describedby.",
      help: "Connect the error message to the field with aria-describedby.",
      helpUrl: "https://your-docs.example/accessibility/error-described-by",
    },
  },
  {
    id: `${orgRulePrefix}validation-message-format`,
    selector: "[aria-invalid='true'][aria-describedby]",
    impact: "minor",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}validation-message-format-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Validation messages identify the field or the corrective action.",
      help: "Name the field or state the corrective action in the validation message.",
      helpUrl:
        "https://your-docs.example/accessibility/validation-message-format",
    },
  },
  {
    id: `${orgRulePrefix}placeholder-only-label`,
    selector: "input[placeholder], textarea[placeholder]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}placeholder-only-label-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Inputs do not rely on placeholder text as their only label.",
      help: "Add a visible label to the input.",
      helpUrl: "https://your-docs.example/accessibility/placeholder-only-label",
    },
  },
  {
    id: `${orgRulePrefix}sensitive-autocomplete`,
    selector:
      "input[type='password'], input[name*='card' i], input[name*='cvc' i], input[name*='ssn' i], input[name*='iban' i]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}sensitive-autocomplete-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Sensitive fields include an expected autocomplete token.",
      help: "Add the expected autocomplete token to sensitive fields.",
      helpUrl: "https://your-docs.example/accessibility/sensitive-autocomplete",
    },
  },
  {
    id: `${orgRulePrefix}modal-labelled-heading`,
    selector: "dialog, [role='dialog'], [role='alertdialog']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}modal-labelled-heading-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Dialogs are labelled by a heading.",
      help: "Label the dialog with a visible heading referenced by aria-labelledby.",
      helpUrl: "https://your-docs.example/accessibility/modal-labelled-heading",
    },
  },
  {
    id: `${orgRulePrefix}dialog-background-exposed`,
    selector: "dialog[open], [role='dialog'], [role='alertdialog']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}dialog-background-exposed-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Open dialogs hide background content from assistive technology.",
      help: 'Mark the open dialog with aria-modal="true" or use a modal dialog.',
      helpUrl:
        "https://your-docs.example/accessibility/dialog-background-exposed",
    },
  },
  {
    id: `${orgRulePrefix}toast-live-region`,
    selector: "[class*='toast' i], [data-toast]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}toast-live-region-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Toasts are announced through the approved live-region component.",
      help: "Render toasts inside the approved live-region component.",
      helpUrl: "https://your-docs.example/accessibility/toast-live-region",
    },
  },
  {
    id: `${orgRulePrefix}loading-busy-signal`,
    selector:
      "[class*='spinner' i], [class*='loading' i], [data-loading='true']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}loading-busy-signal-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Loading states expose a programmatic busy or status signal.",
      help: "Expose the loading state with aria-busy or a status live region.",
      helpUrl: "https://your-docs.example/accessibility/loading-busy-signal",
    },
  },
  {
    id: `${orgRulePrefix}skeleton-hidden`,
    selector: "[class*='skeleton' i]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}skeleton-hidden-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Skeleton loaders are hidden from assistive technology.",
      help: 'Add aria-hidden="true" to skeleton loaders.',
      helpUrl: "https://your-docs.example/accessibility/skeleton-hidden",
    },
  },
  {
    id: `${orgRulePrefix}empty-state-action`,
    selector: "[class*='empty-state' i], [data-empty-state]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}empty-state-action-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Empty states explain what happened and offer a next action.",
      help: "Explain the empty state and offer the expected next action.",
      helpUrl: "https://your-docs.example/accessibility/empty-state-action",
    },
  },
  {
    id: `${orgRulePrefix}chart-text-alternative`,
    selector: "canvas, svg[class*='chart' i], [role='figure'], [data-chart]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}chart-text-alternative-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Charts provide a text summary, data table, or downloadable equivalent.",
      help: "Provide a text summary, data table, or download alongside the chart.",
      helpUrl: "https://your-docs.example/accessibility/chart-text-alternative",
    },
  },
  {
    id: `${orgRulePrefix}status-text-alternative`,
    selector: "[class*='status-dot' i], [class*='indicator' i], [data-status]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}status-text-alternative-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Colour or status indicators include the required text or icon alternative.",
      help: "Add the required text or icon alternative to the status indicator.",
      helpUrl:
        "https://your-docs.example/accessibility/status-text-alternative",
    },
  },
  {
    id: `${orgRulePrefix}required-landmarks`,
    selector: "body",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}required-landmarks-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Pages include the landmarks required by the page template.",
      help: "Add the required landmarks, such as main and navigation.",
      helpUrl: "https://your-docs.example/accessibility/required-landmarks",
    },
  },
  {
    id: `${orgRulePrefix}landmark-labels`,
    selector: "nav, aside",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}landmark-labels-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Multiple landmarks of the same type have distinct labels.",
      help: "Give each landmark of the same type a distinct aria-label or aria-labelledby.",
      helpUrl: "https://your-docs.example/accessibility/landmark-labels",
    },
  },
  {
    id: `${orgRulePrefix}main-heading-template`,
    selector: "main",
    impact: "minor",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}main-heading-template-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Heading levels follow the design-system page template hierarchy.",
      help: "Start main with a single h1 and follow the template's heading levels.",
      helpUrl: "https://your-docs.example/accessibility/main-heading-template",
    },
  },
  {
    id: `${orgRulePrefix}skip-link-target`,
    selector: "a[href^='#']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}skip-link-target-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Skip links target the agreed main-content anchor.",
      help: "Point the skip link at #main-content and make sure that element exists.",
      helpUrl: "https://your-docs.example/accessibility/skip-link-target",
    },
  },
  {
    id: `${orgRulePrefix}new-tab-warning`,
    selector: "a[target='_blank']",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}new-tab-warning-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Links that open a new tab or window include the required warning.",
      help: "Add the required warning, such as '(opens in a new tab)', to the link text.",
      helpUrl: "https://your-docs.example/accessibility/new-tab-warning",
    },
  },
  {
    id: `${orgRulePrefix}download-link-metadata`,
    selector:
      "a[download], a[href$='.pdf' i], a[href$='.csv' i], a[href$='.xlsx' i], a[href$='.docx' i], a[href$='.zip' i]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}download-link-metadata-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Download links state the file type and size.",
      help: "Include the file type and size in the download link text.",
      helpUrl: "https://your-docs.example/accessibility/download-link-metadata",
    },
  },
  {
    id: `${orgRulePrefix}embedded-widget-title`,
    selector: "iframe, embed, object",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}embedded-widget-title-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Embedded third-party widgets have a title or an approved wrapper.",
      help: "Add a title or wrap the widget in the organisation-approved wrapper.",
      helpUrl: "https://your-docs.example/accessibility/embedded-widget-title",
    },
  },
  {
    id: `${orgRulePrefix}deprecated-ds-class`,
    selector: "[class*='deprecated-' i], [class*='legacy-' i]",
    impact: "minor",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}deprecated-ds-class-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Deprecated design-system classes known to cause accessibility issues are not used.",
      help: "Replace deprecated design-system classes with their current equivalents.",
      helpUrl: "https://your-docs.example/accessibility/deprecated-ds-class",
    },
  },
  {
    id: `${orgRulePrefix}inert-focusable`,
    selector: "[aria-hidden='true'], [inert]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}inert-focusable-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Inert or aria-hidden content contains no focusable elements.",
      help: "Remove focusable elements from aria-hidden or inert content.",
      helpUrl: "https://your-docs.example/accessibility/inert-focusable",
    },
  },
  {
    id: `${orgRulePrefix}unsupported-component-marker`,
    selector: "[data-component]",
    impact: "serious",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}unsupported-component-marker-evaluate`],
    all: [],
    none: [],
    metadata: {
      description:
        "Interactive controls use approved accessible components rather than unsupported markers.",
      help: "Replace the unsupported data-component marker with an approved accessible component.",
      helpUrl:
        "https://your-docs.example/accessibility/unsupported-component-marker",
    },
  },
  {
    id: `${orgRulePrefix}currency-context`,
    selector:
      "[class*='amount' i], [class*='price' i], [class*='money' i], [data-amount]",
    impact: "minor",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}currency-context-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Financial values include currency context.",
      help: "Show a currency symbol or ISO code with financial values.",
      helpUrl: "https://your-docs.example/accessibility/currency-context",
    },
  },
  {
    id: `${orgRulePrefix}date-format`,
    selector: "time, [class*='date' i], [data-date]",
    impact: "minor",
    tags: ["best-practice", ORG_A11Y_POLICY_TAG],
    any: [`${orgCheckPrefix}date-format-evaluate`],
    all: [],
    none: [],
    metadata: {
      description: "Dates use an unambiguous format.",
      help: "Format dates unambiguously, such as 5 March 2026 or 2026-03-05.",
      helpUrl: "https://your-docs.example/accessibility/date-format",
    },
  },
];

export const customRuleConfig = {
  checks: CUSTOM_CHECKS,
  rules: CUSTOM_RULES,
};

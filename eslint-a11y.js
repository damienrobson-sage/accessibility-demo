/**
 * ESLint plugin for accessibility rules.
 *
 * Usage:
 *
 * import a11y from "./path/to/Accessibility Team/eslint-a11y.js";
 * export default [
 * {
 *   ...,
 *   plugins: { a11y },
 *   rules: {
 *     "a11y/missing-role": "warn",
 *     // Add more rules here
 *   },
 * },
 *];
 */

const findAttribute = (node, name) =>
  node.attributes.find(
    (attr) => attr.type === "JSXAttribute" && attr.name.name === name,
  );

/**
 * Missing role attribute on <div> elements with an aria-label
 */
const missingRole = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require a `role` attribute on `<div>` elements that have an `aria-label`",
      recommended: false,
      url: "https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/",
    },
    messages: {
      missingRole:
        "{{element}} with an `aria-label` should also have a `role` attribute.",
      addRole: "Add a `role` attribute.",
      removeAriaLabel: "Remove the `aria-label` attribute.",
    },
    hasSuggestions: true,
    schema: [],
  },
  create: function (context) {
    const sourceCode = context.sourceCode || context.getSourceCode();
    const TARGET_ELEMENTS = new Set(["div", "Box"]);

    return {
      JSXOpeningElement(node) {
        if (
          node.name.type !== "JSXIdentifier" ||
          !TARGET_ELEMENTS.has(node.name.name)
        ) {
          return;
        }

        const ariaLabel = findAttribute(node, "aria-label");
        if (!ariaLabel || findAttribute(node, "role")) {
          return;
        }

        context.report({
          node,
          messageId: "missingRole",
          data: {
            element: node.name.name,
          },
          suggest: [
            {
              messageId: "addRole",
              fix: (fixer) =>
                fixer.insertTextAfter(node.name, ' role="region"'),
            },
            {
              messageId: "removeAriaLabel",
              fix: (fixer) => {
                const previous = sourceCode.getTokenBefore(ariaLabel);
                return fixer.removeRange([
                  previous.range[1],
                  ariaLabel.range[1],
                ]);
              },
            },
          ],
        });
      },
    };
  },
};

const useOfHr = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "`hr` elements should only be used to separate content that is thematically related.",
      recommended: false,
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/hr#usage_notes",
    },
    messages: {
      useOfHr:
        "`hr` elements should only be used to separate content that is thematically related.",
      swapToDiv: "Use a styled `<div>` element instead of `<hr>`.",
    },
    hasSuggestions: true,
    schema: [],
  },
  create: function (context) {
    const TARGET_ELEMENTS = new Set(["hr", `Hr`]);
    return {
      JSXOpeningElement(node) {
        if (
          node.name.type === "JSXIdentifier" &&
          TARGET_ELEMENTS.has(node.name.name)
        ) {
          context.report({
            node,
            messageId: "useOfHr",
            suggest: [
              {
                messageId: "swapToDiv",
                fix: (fixer) => {
                  return [
                    fixer.replaceText(node.name, "div"),
                    fixer.insertTextAfter(
                      node.name,
                      ' style={{borderBottom: "1px solid #ccc"}}',
                    ),
                  ];
                },
              },
            ],
          });
        }
      },
    };
  },
};

const skippedHeadings = {
  meta: {
    type: "problem",
    docs: {
      description: "Ensure headings are not skipped.",
      recommended: false,
    },
    schema: [],
    messages: {
      skippedHeadings: "Headings should not be skipped.",
      headingLevelSkipped: "Heading level {{level}} should not be skipped.",
    },
  },
  create: function (context) {
    const headingLevels = [];

    return {
      JSXOpeningElement(node) {
        if (node.name.type === "JSXIdentifier") {
          if (node.name.name === "Typography") {
            const variantAttr = findAttribute(node, "variant");
            const variant = variantAttr?.value?.value;
            const isHeadingVariant = /^h[1-6]$/.test(variant);

            if (isHeadingVariant) {
              const level = parseInt(variant[1], 10);
              const previousLevel =
                headingLevels.length > 0
                  ? headingLevels[headingLevels.length - 1]
                  : 0;

              if (headingLevels.length > 0 && level > previousLevel + 1) {
                context.report({
                  node,
                  messageId: "headingLevelSkipped",
                  data: {
                    level: previousLevel + 1,
                  },
                });
              }
              headingLevels.push(level);
            }
          } else if (/^h[1-6]$/.test(node.name.name)) {
            const level = parseInt(node.name.name[1], 10);
            const previousLevel =
              headingLevels.length > 0
                ? headingLevels[headingLevels.length - 1]
                : 0;

            if (headingLevels.length > 0 && level > previousLevel + 1) {
              context.report({
                node,
                messageId: "headingLevelSkipped",
                data: {
                  level: previousLevel + 1,
                },
              });
            }
            headingLevels.push(level);
          }
        }
      },
    };
  },
};

export default {
  rules: {
    "missing-role": missingRole,
    "use-of-hr": useOfHr,
    "skipped-headings": skippedHeadings,
  },
};

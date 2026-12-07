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

    const findAttribute = (node, name) =>
      node.attributes.find(
        (attr) => attr.type === "JSXAttribute" && attr.name.name === name,
      );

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

export default {
  rules: {
    "missing-role": missingRole,
  },
};

import type { Element, Root } from "hast";

/**
 * Wrap every table in a horizontally scrollable container.
 *
 * A table with long cells does not fit the 600px reading column. Left
 * alone it pushes the whole page sideways: the reader ends up scrolling
 * horizontally to read the article, and the fixed header slides out of
 * view along with the rest of the layout.
 *
 * The wrapper scrolls the table on its own, so the page stays put.
 * `tabindex="0"` makes the scroll region reachable with the keyboard —
 * a scrollable element that cannot be focused is unreachable for anyone
 * not using a mouse.
 */
export function rehypeTableWrapper() {
  return (tree: Root) => {
    walk(tree);
  };
}

function walk(node: Root | Element): void {
  if (!("children" in node) || !node.children) return;

  node.children = node.children.map(child => {
    if (child.type === "element" && child.tagName === "table") {
      const wrapper: Element = {
        type: "element",
        tagName: "div",
        properties: { className: ["table-wrapper"], tabIndex: 0 },
        children: [child],
      };

      return wrapper;
    }

    if (child.type === "element") {
      walk(child);
    }

    return child;
  });
}

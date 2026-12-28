import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

type Props = Record<string, any>;

/**
 * Every element in a rendered tree that matches, so a test without a DOM can
 * read a prop or call a handler. Components are not rendered, only their
 * elements and children.
 */
export const findElements = (
  node: ReactNode,
  matches: (element: ReactElement<Props>) => boolean,
): ReactElement<Props>[] =>
  Children.toArray(node).flatMap((child) => {
    if (!isValidElement<Props>(child)) return [];
    return [
      ...(matches(child) ? [child] : []),
      ...findElements(child.props.children, matches),
    ];
  });

// Predicate utilities for node type classification
export { isListParent, isList, isTextNode } from './indent.utils';

/**
 * The data snapshot passed into every keyboard-shortcut handler.
 * Resolved once per keypress so each handler receives a stable, consistent view
 * of the editor state — no handler can accidentally observe mid-chain mutations.
 */
export interface ShortcutContext {
  editor: any;
  state: any;
  view: any;
  $from: any;
  $to: any;
  selectionIsEmpty: boolean;
  currentNode: any;
}

/**
 * A single link in a Chain of Responsibility for keyboard shortcuts.
 * Returns `true` if this handler consumed the event (chain stops),
 * or `false` to pass control to the next handler in the chain.
 */
export type ShortcutHandler = (context: ShortcutContext) => boolean;

/**
 * Runs each handler in order. Stops and returns `true` as soon as one
 * handler claims the event. Returns `false` if no handler matched.
 */
export function runChain(handlers: ShortcutHandler[], context: ShortcutContext): boolean {
  for (const handler of handlers) {
    if (handler(context)) {
      return true;
    }
  }
  return false;
}

/**
 * CommandProps is provided by TipTap's addCommands.
 * Contains transaction, state, dispatch, and helper chains/commands.
 */
import type { CommandProps } from '@tiptap/react';

/**
 * A single link in a Chain of Responsibility for indent commands.
 * Returns `true` if this handler consumed the command (chain stops),
 * or `false` to pass control to the next handler in the chain.
 */
export type IndentHandler = (commands: CommandProps) => boolean;

/**
 * Runs each indent handler in order. Stops and returns `true` as soon as one
 * handler claims the command. Returns `false` if no handler matched.
 */
export function runIndentChain(handlers: IndentHandler[], commands: CommandProps): boolean {
  let index = 0;
  for (const handler of handlers) {
    index = index++;
    if (handler(commands)) return true;
  }
  return false;
}

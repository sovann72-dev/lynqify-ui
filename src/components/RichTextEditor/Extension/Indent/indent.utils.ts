/**
 * Predicates that classify ProseMirror node types used throughout the indent logic.
 * Kept as plain functions (not constants/enums) so TypeScript infers the correct
 * string-narrowing type when used in conditional branches.
 */
export const isListParent = (name: string) => name === 'bulletList' || name === 'orderedList';
export const isList = (name: string) => name === 'listItem';
export const isTextNode = (name: string) => name === 'paragraph' || name === 'heading';

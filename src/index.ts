export * from './components/RichTextEditor/Extension/extensions';
export { Editor, type EditorEvents, useEditor, EditorContent } from '@tiptap/react';
export { type JSONContent } from '@tiptap/core';
export * from '@tiptap/pm/model';
export * from '@tiptap/pm/view';
export * from '@tiptap/pm/state';

// Tiptap Extensions
export { default as Bold } from '@tiptap/extension-bold';
export { default as Color } from '@tiptap/extension-color';
export { default as Document } from '@tiptap/extension-document';
export { default as FileHandler } from '@tiptap/extension-file-handler';
export { default as HardBreak } from '@tiptap/extension-hard-break';
export { default as Heading } from '@tiptap/extension-heading';
export { default as Highlight } from '@tiptap/extension-highlight';
export { default as Image } from '@tiptap/extension-image';
export { default as Italic } from '@tiptap/extension-italic';
export { default as Link } from '@tiptap/extension-link';
export {
  BulletList,
  OrderedList,
  ListItem,
  ListKeymap,
  TaskList,
  TaskItem,
} from '@tiptap/extension-list';
export { default as Mention } from '@tiptap/extension-mention';
export { default as Paragraph } from '@tiptap/extension-paragraph';
export { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
export { default as Text } from '@tiptap/extension-text';
export { default as TextAlign } from '@tiptap/extension-text-align';
export { TextStyle } from '@tiptap/extension-text-style';
export { default as Underline } from '@tiptap/extension-underline';
export { CharacterCount, Placeholder, UndoRedo as History } from '@tiptap/extensions';

// Internal Extensions
export { CustomParagraph } from './components/RichTextEditor/Extension/custom-paragraph.extension';
export { CustomLink } from './components/RichTextEditor/Extension/custom-link.extension';
export { IndentExtension } from './components/RichTextEditor/Extension/Indent/indent.extension';
export {
  CustomListItem,
  CustomBulletList,
  CustomOrderedList,
} from './components/RichTextEditor/Extension/List/custom-list-item.extension';
export { DynamicBulletStyling } from './components/RichTextEditor/Extension/List/dynamic-bullet-styling.extension';
export { ListIndentIntegration } from './components/RichTextEditor/Extension/list-indent-integration.extension';
export { FontSize } from './components/RichTextEditor/Extension/tiptap-extension-fontsize';
export { LineHeight } from './components/RichTextEditor/Extension/tiptap-extension-lineheight';
export { MentionStorage } from './components/RichTextEditor/Extension/mentionstorage.extension';
export { BatchSegmentImagesExtension } from './components/RichTextEditor/Extension/BatchSegmentImages/batch-segment-images.extension';
export { ImageResize } from './components/RichTextEditor/Extension/Image/ImageResize';
export { Video } from './components/RichTextEditor/Extension/Videos/video.extension';
export type { ResizeLimits } from './components/RichTextEditor/Extension/Image/ImageResize';
export type {
  BatchImage,
  BatchSegmentImagesOptions,
  BatchImageGalleryProps,
} from './components/RichTextEditor/Extension/BatchSegmentImages/batch-segment-images.types';
export type {
  VideoAttributes,
  SubtitleTrack,
} from './components/RichTextEditor/Extension/Videos/types';

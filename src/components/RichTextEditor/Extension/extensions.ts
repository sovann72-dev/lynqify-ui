import Bold from '@tiptap/extension-bold';
import Color from '@tiptap/extension-color';
import Document from '@tiptap/extension-document';
import FileHandler from '@tiptap/extension-file-handler';
import HardBreak from '@tiptap/extension-hard-break';
import Heading from '@tiptap/extension-heading';
import Highlight from '@tiptap/extension-highlight';
import Italic from '@tiptap/extension-italic';
import {
  BulletList,
  OrderedList,
  ListItem,
  ListKeymap,
  TaskList,
  TaskItem,
} from '@tiptap/extension-list';
import Mention from '@tiptap/extension-mention';
import Paragraph from '@tiptap/extension-paragraph';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Text from '@tiptap/extension-text';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import { CharacterCount, Placeholder, UndoRedo as History } from '@tiptap/extensions';
import { CustomLink } from '@/components/RichTextEditor/Extension/custom-link.extension';
import { CustomParagraph } from '@/components/RichTextEditor/Extension/custom-paragraph.extension';
import { ImageResize } from '@/components/RichTextEditor/Extension/Image/ImageResize';
import { IndentExtension } from '@/components/RichTextEditor/Extension/Indent/indent.extension';
import {
  CustomBulletList,
  CustomListItem,
  CustomOrderedList,
} from '@/components/RichTextEditor/Extension/List/custom-list-item.extension';
import { DynamicBulletStyling } from '@/components/RichTextEditor/Extension/List/dynamic-bullet-styling.extension';
import { ListIndentIntegration } from '@/components/RichTextEditor/Extension/list-indent-integration.extension';
import { FontSize } from '@/components/RichTextEditor/Extension/tiptap-extension-fontsize';
import { LineHeight } from '@/components/RichTextEditor/Extension/tiptap-extension-lineheight';
import { Video } from '@/components/RichTextEditor/Extension/Videos/video.extension';

export const ALL_EXTENSIONS = [
  Bold,
  CharacterCount,
  Color,
  Document,
  FileHandler,
  Heading,
  Highlight,
  ImageResize,
  CustomLink,
  ListItem,
  ListKeymap,
  Mention,
  OrderedList,
  Placeholder,
  Table,
  TableCell,
  TableHeader,
  TableRow,
  TaskItem,
  TaskList,
  TextAlign,
  TextStyle,
  Underline,
  Video,

  // Missing from BASE_EXTENSIONS
  Paragraph,
  Text,
  Italic,
  // Gapcursor,
  HardBreak,
  History,
  CustomListItem,
  FontSize,
  LineHeight,
  BulletList,
  DynamicBulletStyling,
];

export const BASE_EXTENSIONS = [
  CustomParagraph, // CONVENTION - Replaces Paragraph with selectable indent spacing (T006-T007)
  TextStyle,
  Color,
  History.configure({
    // T012, T091: Pause-based undo/redo granularity (FR-032, FR-033)
    // Verified: Rapid Tab presses within 500ms are grouped as single undo unit
    // This matches Google Docs behavior (spec requirement)
    newGroupDelay: 500, // Group operations within 500ms window
    depth: 100, // Max undo stack depth
  }),
  // COMMENTED OUT TEMPORARILY THE GAPCURSOR FIRST BECAUSE WE DON'T NEED VISUAL EFFECT FROM GAPCUROSR AND WE DO CUSTOM IMAGES CURSOR ANYWAY. UNCOMMENT IT IF NEEDED LATER.
  // Gapcursor,
  HardBreak,
  Underline,
  Bold,
  Italic,
  TaskItem,
  CustomListItem, // T011: ListItem with indent attribute
  Document,
  Text,
  FontSize,
  LineHeight,
  CustomBulletList, // T009: BulletList with indent attribute
  // No custom keymap, just dynamic styling
  DynamicBulletStyling,
  ImageResize,
  ListIndentIntegration, // T029: Indent attribute transfer (FR-020, FR-021, FR-023)

  TextAlign.configure({
    types: ['heading', 'paragraph'],
  }),
  CustomOrderedList.configure({
    // T010: OrderedList with indent attribute
    itemTypeName: 'listItem',
    keepMarks: true,
    keepAttributes: true,
  }),

  CustomLink,
  Video,
  // Must be last to have highest keyboard shortcut priority

  CharacterCount,
  Placeholder.configure({
    placeholder: 'Write something …',
  }),
  IndentExtension,
];

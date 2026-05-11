import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Heading from '@tiptap/extension-heading';
import Text from '@tiptap/extension-text';
import { TextSelection } from '@tiptap/pm/state';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CustomParagraph } from '../../custom-paragraph.extension';
import {
  handleBackspaceDeleteEmptyIndentedLine,
  handleBackspaceDeleteEmptyParagraphAfterList,
  handleBackspaceOutdentAtLineStart,
} from '../backspace.indent.handlers';
import { IndentExtension } from '../indent.extension';
import {
  handleShiftTabFromEmptyParagraphAfterList,
  handleShiftTabMultiNodeSelection,
} from '../shifttab.indent.handlers';
import { handleTabMidTextCursor, handleTabSingleNodeTextSelection } from '../tab.indent.handlers';

describe('Indent Extension', () => {
  let editor: Editor;

  beforeEach(() => {
    editor = new Editor({
      extensions: [Document, Text, CustomParagraph, Heading, IndentExtension],
    });
  });

  describe('Default Behavior', () => {
    it('should default indent to 0', () => {
      editor.commands.setContent('<p>Hello</p>');
      expect(editor.getAttributes('paragraph').indent).toBe(0);
    });

    it('should render correct padding style', () => {
      editor.commands.setContent('<p data-indent="2">Hello</p>');
      expect(editor.getAttributes('paragraph').indent).toBe(2);

      const html = editor.getHTML();
      expect(html).toContain('padding-left: 40px');
    });
  });

  describe('Commands', () => {
    it('should increase indent with indent command', () => {
      editor.commands.setContent('<p>Hello</p>');
      editor.commands.indent();
      expect(editor.getAttributes('paragraph').indent).toBe(1);
    });

    it('should decrease indent with outdent command when cursor is at start', () => {
      editor.commands.setContent('<p data-indent="2">Hello</p>');
      // Set selection to start of paragraph (position 1)
      editor.commands.setTextSelection(1);
      editor.commands.outdent();
      expect(editor.getAttributes('paragraph').indent).toBe(1);
    });

    it('should not decrease indent with outdent command when cursor is not at start', () => {
      editor.commands.setContent('<p data-indent="2">Hello</p>');
      // Set selection to middle (position 2, after 'H')
      editor.commands.setTextSelection(2);
      editor.commands.outdent();
      expect(editor.getAttributes('paragraph').indent).toBe(2); // Should remain 2
    });

    it('should decrease indent with outdentShiftTab regardless of cursor position', () => {
      editor.commands.setContent('<p data-indent="2">Hello</p>');
      // Set selection to middle (position 2, after 'H')
      editor.commands.setTextSelection(2);
      editor.commands.outdentShiftTab();
      expect(editor.getAttributes('paragraph').indent).toBe(1);
    });
  });

  describe('Tab Handlers', () => {
    it('should insert tab character mid-text', () => {
      editor.commands.setContent('<p>Hello</p>');
      editor.commands.setTextSelection(2); // After 'H'

      const context = {
        editor,
        state: editor.state,
        view: editor.view,
        $from: editor.state.selection.$from,
        $to: editor.state.selection.$to,
        selectionIsEmpty: editor.state.selection.empty,
        currentNode: editor.state.selection.$from.node(),
      };

      const handled = handleTabMidTextCursor(context);
      expect(handled).toBe(true);
      expect(editor.getText()).toBe('H\tello');
    });

    it('should insert tab character when text is selected (single node, not list)', () => {
      editor.commands.setContent('<p>Hello</p>');
      // Select 'ell' (from pos 2 to 5)
      editor.commands.setTextSelection({ from: 2, to: 5 });

      const context = {
        editor,
        state: editor.state,
        view: editor.view,
        $from: editor.state.selection.$from,
        $to: editor.state.selection.$to,
        selectionIsEmpty: editor.state.selection.empty,
        currentNode: editor.state.selection.$from.node(),
      };

      const handled = handleTabSingleNodeTextSelection(context);
      expect(handled).toBe(true);
      expect(editor.getText()).toBe('H\to');
    });
  });

  describe('Backspace Handlers', () => {
    it('should outdent when backspace is pressed at start of line', () => {
      editor.commands.setContent('<p data-indent="2">Hello</p>');
      editor.commands.setTextSelection(1); // Start

      const context = {
        editor,
        state: editor.state,
        view: editor.view,
        $from: editor.state.selection.$from,
        $to: editor.state.selection.$to,
        selectionIsEmpty: editor.state.selection.empty,
        currentNode: editor.state.selection.$from.node(),
      };

      const handled = handleBackspaceOutdentAtLineStart(context);
      expect(handled).toBe(true);
      expect(editor.getAttributes('paragraph').indent).toBe(1);
    });

    it('should delete empty indented line on backspace', () => {
      const mockNode = {
        type: { name: 'paragraph' },
        attrs: { indent: 2 },
        content: { size: 0 },
        nodeSize: 2,
      };
      const mockTr = {
        delete: vi.fn(),
      };
      const mockView = {
        dispatch: vi.fn(),
      };
      const context = {
        state: { tr: mockTr },
        view: mockView,
        $from: { before: vi.fn().mockReturnValue(1) },
        currentNode: mockNode,
      };

      const handled = handleBackspaceDeleteEmptyIndentedLine(context as any);
      expect(handled).toBe(true);
      expect(mockTr.delete).toHaveBeenCalledWith(1, 3);
      expect(mockView.dispatch).toHaveBeenCalled();
    });

    it('should delete empty paragraph after list on backspace', () => {
      const mockNode = {
        type: { name: 'paragraph' },
        attrs: { indent: 0 },
        content: { size: 0 },
        nodeSize: 2,
      };
      const mockPrevNode = {
        type: { name: 'bulletList' },
      };
      const mockTr = {
        delete: vi.fn(),
      };
      const mockView = {
        dispatch: vi.fn(),
      };
      const mockResolve = vi.fn().mockReturnValue({ nodeBefore: mockPrevNode });
      const context = {
        state: { tr: mockTr, doc: { resolve: mockResolve } },
        view: mockView,
        $from: {
          pos: 5,
          start: vi.fn().mockReturnValue(5),
          before: vi.fn().mockReturnValue(5),
        },
        currentNode: mockNode,
      };

      const handled = handleBackspaceDeleteEmptyParagraphAfterList(context as any);
      expect(handled).toBe(true);
      expect(mockTr.delete).toHaveBeenCalledWith(5, 7);
      expect(mockView.dispatch).toHaveBeenCalled();
    });
  });

  describe('Shift+Tab Handlers', () => {
    it('should move cursor to last list item on Shift+Tab from empty paragraph after list', () => {
      const mockNode = {
        type: { name: 'paragraph' },
        content: { size: 0 },
      };
      const mockPrevNode = {
        type: { name: 'bulletList' },
      };
      const mockTr = {
        setSelection: vi.fn().mockReturnThis(),
      };
      const mockView = {
        dispatch: vi.fn(),
      };
      const mockResolve = vi.fn().mockImplementation((pos) => {
        if (pos === 5) return { nodeBefore: mockPrevNode };
        return {};
      });
      const context = {
        state: { tr: mockTr, doc: { resolve: mockResolve } },
        view: mockView,
        $from: { before: vi.fn().mockReturnValue(5) },
        currentNode: mockNode,
        selectionIsEmpty: true,
      };

      const mockSelection = {};
      const nearSpy = vi.spyOn(TextSelection, 'near').mockReturnValue(mockSelection as any);

      const handled = handleShiftTabFromEmptyParagraphAfterList(context as any);

      nearSpy.mockRestore();
      expect(handled).toBe(true);
      expect(mockTr.setSelection).toHaveBeenCalled();
      expect(mockView.dispatch).toHaveBeenCalled();
    });

    it('should decrease indent for multiple nodes on Shift+Tab', () => {
      editor.commands.setContent('<p data-indent="2">P1</p><p data-indent="2">P2</p>');
      editor.commands.setTextSelection({ from: 1, to: 10 });

      const context = {
        editor,
        state: editor.state,
        view: editor.view,
        $from: editor.state.selection.$from,
        $to: editor.state.selection.$to,
        selectionIsEmpty: editor.state.selection.empty,
        currentNode: editor.state.selection.$from.node(),
      };

      const handled = handleShiftTabMultiNodeSelection(context);
      expect(handled).toBe(true);

      const html = editor.getHTML();
      expect(html).toContain('data-indent="1"');
      expect(html).not.toContain('data-indent="2"');
    });
  });

  describe('Enter Key', () => {
    it('should preserve indent on Enter in the middle of text', () => {
      editor.commands.setContent('<p data-indent="2">Hello</p>');
      editor.commands.setTextSelection(2); // After 'H'

      editor.commands._handleEnterKeyDown();

      const html = editor.getHTML();
      expect(html).toContain('data-indent="2"');
      expect(html).toContain('>H</p>');
      expect(html).toContain('>ello</p>');
    });
  });
});

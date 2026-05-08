import { describe, expect, it } from 'vitest';
import '@testing-library/jest-dom';
import { AttributeParser } from '../utils/attribute-parser';
import { clampWidth } from '../utils/clamp-width';
import { StyleManager } from '../utils/style-manager';

describe('ImageResize Utils', () => {
  describe('clampWidth', () => {
    it('should clamp width within limits', () => {
      const limits = { minWidth: 100, maxWidth: 500 };
      expect(clampWidth(50, limits)).toBe(100);
      expect(clampWidth(300, limits)).toBe(300);
      expect(clampWidth(600, limits)).toBe(500);
    });

    it('should handle undefined limits', () => {
      expect(clampWidth(50, {})).toBe(50);
      expect(clampWidth(-10, {})).toBe(0);
    });
  });

  describe('AttributeParser', () => {
    it('should extract width from style', () => {
      expect(AttributeParser.extractWidthFromStyle('width: 200px; height: auto;')).toBe('200');
      expect(AttributeParser.extractWidthFromStyle('height: auto;')).toBe(null);
    });

    it('should parse image attributes', () => {
      const img = document.createElement('img');
      const attrs = {
        src: 'test.png',
        alt: 'test image',
        containerStyle: 'width: 300px;',
      };
      AttributeParser.parseImageAttributes(attrs, img);
      expect(img).toHaveAttribute('src', 'test.png');
      expect(img).toHaveAttribute('alt', 'test image');
      expect(img).toHaveAttribute('width', '300');
    });
  });

  describe('StyleManager', () => {
    it('should return correct container style', () => {
      expect(StyleManager.getContainerStyle(false, '200px')).toContain('width: 200px');
      expect(StyleManager.getContainerStyle(false, '0px')).toContain('width: 100%');
      expect(StyleManager.getContainerStyle(true, '200px')).toContain('display: inline-block');
    });

    it('should return correct wrapper style', () => {
      expect(StyleManager.getWrapperStyle(true)).toContain('display: inline-block');
      expect(StyleManager.getWrapperStyle(false)).toContain('display: flex');
    });
  });
});

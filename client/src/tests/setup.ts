import '@testing-library/jest-dom/vitest';

// Mock IntersectionObserver for Framer Motion whileInView in jsdom
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

// Mock ResizeObserver for PillNav in jsdom
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: MockResizeObserver,
});

// Mock Web Animations API for PillNav in jsdom
if (!Element.prototype.animate) {
  Element.prototype.animate = function () {
    return {
      onfinish: null,
      cancel: () => {},
      finish: () => {},
    } as unknown as Animation;
  };
}
if (!Element.prototype.getAnimations) {
  Element.prototype.getAnimations = function () {
    return [];
  };
}

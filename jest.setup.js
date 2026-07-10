import '@testing-library/jest-dom';

// jsdom does not implement layout, which TanStack Virtual relies on
// (offsetHeight/Width, getBoundingClientRect). Stub sensible defaults so
// virtualization-dependent components can mount in tests.
Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
  configurable: true,
  value: 560,
});
Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
  configurable: true,
  value: 1024,
});

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// @ts-ignore
global.ResizeObserver = global.ResizeObserver || ResizeObserverStub;

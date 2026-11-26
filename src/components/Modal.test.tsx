// @vitest-environment happy-dom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MotionGlobalConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Modal } from './Modal';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
MotionGlobalConfig.skipAnimations = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  host.id = 'root';
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
});

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 80)));
const dialogButtons = () => Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'));
const press = (key: string, shiftKey = false) =>
  act(() => {
    (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
  });

/** Like StatsBar: an inline onClose and a button that re-renders the parent. */
function Panel({ onClosed }: { onClosed?: () => void }) {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button">Behind the dialog</button>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          onClosed?.();
        }}
        title="Durum"
      >
        <button type="button">Canları doldur</button>
        <button type="button" onClick={() => setCount((c) => c + 1)}>
          Kış uykusu al {count}
        </button>
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('focuses the first control when it opens', async () => {
    await act(async () => root.render(<Panel />));
    await settle();
    expect(document.activeElement).toBe(dialogButtons()[0]);
  });

  it('keeps focus on the control the learner used when the parent re-renders', async () => {
    await act(async () => root.render(<Panel />));
    await settle();
    const second = dialogButtons()[1];
    second.focus();
    await act(async () => second.click());
    await settle();
    expect(document.activeElement).toBe(second);
  });

  it('keeps Tab and Shift+Tab inside the dialog', async () => {
    await act(async () => root.render(<Panel />));
    await settle();
    const [first, second] = dialogButtons();
    second.focus();
    await press('Tab');
    expect(document.activeElement).toBe(first);
    await press('Tab', true);
    expect(document.activeElement).toBe(second);
  });

  it('makes the page behind it inert until it closes', async () => {
    await act(async () => root.render(<Panel />));
    await settle();
    expect(host.hasAttribute('inert')).toBe(true);
    await press('Escape');
    await settle();
    expect(host.hasAttribute('inert')).toBe(false);
  });

  it('closes on Escape', async () => {
    let closed = 0;
    await act(async () => root.render(<Panel onClosed={() => (closed += 1)} />));
    await settle();
    await press('Escape');
    expect(closed).toBe(1);
  });
});

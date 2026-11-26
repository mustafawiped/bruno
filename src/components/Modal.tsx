import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { springs } from '../design/motion';

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open dialogs; the app behind them stays inert while any is open. */
let openDialogs = 0;
function setAppInert(opening: boolean) {
  openDialogs = Math.max(0, openDialogs + (opening ? 1 : -1));
  document.getElementById('root')?.toggleAttribute('inert', openDialogs > 0);
}

/** Next control for Tab inside a dialog: wraps at both ends; from outside it enters at an edge. */
export function trapIndex(current: number, count: number, backwards: boolean): number {
  if (count === 0) return -1;
  if (current < 0) return backwards ? count - 1 : 0;
  return (current + (backwards ? count - 1 : 1)) % count;
}

/**
 * Dialog: bottom sheet on phones, centered card from `sm` up. Esc and backdrop close it.
 * Focus moves in once on open, Tab stays inside, and the page behind is inert.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  labelledBy,
  dark = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  labelledBy?: string;
  dark?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  // Callers pass onClose inline; keeping it in a ref stops every parent re-render from re-running
  // the open effect, which used to pull focus back to the first button.
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    setAppInert(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const next = trapIndex(items.indexOf(document.activeElement as HTMLElement), items.length, e.shiftKey);
      e.preventDefault();
      items[next]?.focus();
    };
    window.addEventListener('keydown', onKey, true);
    const t = window.setTimeout(() => {
      const p = panel.current;
      (p?.querySelector<HTMLElement>('[data-autofocus]') ?? p?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    }, 30);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.clearTimeout(t);
      setAppInert(false);
      prev?.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Kapat"
            className="absolute inset-0 cursor-default bg-ink/45"
            onClick={onClose}
            tabIndex={-1}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            aria-label={labelledBy ? undefined : title}
            className={
              'relative w-full max-w-md rounded-t-[28px] p-6 shadow-pop sm:m-4 sm:rounded-[28px] ' +
              (dark ? 'bg-ink text-white' : 'bg-white')
            }
            style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={springs.soft}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

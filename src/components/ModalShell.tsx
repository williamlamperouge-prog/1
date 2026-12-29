import React, { useEffect, useRef } from 'react';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  dataTestId?: string;
  /** Tailwind classes for the dialog panel (width, border, background, layout). */
  panelClassName?: string;
  /** Optional classes for the backdrop overlay. */
  overlayClassName?: string;
  /** Optional element ref to focus when the modal opens. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Whether clicking the backdrop closes the dialog (default: true). */
  closeOnBackdrop?: boolean;
  /** Whether pressing Escape closes the dialog (default: true). */
  closeOnEscape?: boolean;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

// Track open modal stack and body scroll lock count so nested dialogs only
// close the topmost layer and never prematurely unlock page scrolling.
const modalStack: symbol[] = [];
let scrollLockCount = 0;
let previousBodyOverflow = '';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    if (el.closest('[inert]')) return false;
    if (typeof el.checkVisibility === 'function') {
      return el.checkVisibility({ checkVisibilityCSS: true });
    }
    return true;
  });
}

/**
 * Shared accessible modal shell providing backdrop-click dismissal,
 * Escape-key handling, ref-counted body scroll locking, Tab focus trapping,
 * and focus restoration on close.
 */
export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  ariaLabelledBy,
  ariaLabel,
  dataTestId,
  panelClassName = 'flex max-h-[85vh] w-full max-w-lg flex-col rounded-md border border-[#CA8A04] bg-[#060910] shadow-2xl',
  overlayClassName = 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4',
  initialFocusRef,
  closeOnBackdrop = true,
  closeOnEscape = true,
  children,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const closeOnEscapeRef = useRef(closeOnEscape);
  const mouseDownOnBackdropRef = useRef(false);
  const tokenRef = useRef<symbol>(Symbol('modal'));

  onCloseRef.current = onClose;
  closeOnEscapeRef.current = closeOnEscape;

  useEffect(() => {
    if (!isOpen) return;

    const token = tokenRef.current;
    modalStack.push(token);

    if (scrollLockCount === 0 && typeof document !== 'undefined') {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    scrollLockCount += 1;

    const opener =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // Defer slightly so conditional child inputs (e.g. autoFocus) mount cleanly.
    const focusFrame = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const preferred = initialFocusRef?.current;
      if (
        preferred &&
        preferred.isConnected &&
        !preferred.hasAttribute('disabled') &&
        preferred.getAttribute('aria-hidden') !== 'true' &&
        !preferred.closest('[inert]')
      ) {
        preferred.focus();
        return;
      }
      if (panel.contains(document.activeElement)) return;
      const focusables = getFocusableElements(panel);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        panel.focus();
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalStack[modalStack.length - 1] !== token) return;

      if (e.key === 'Escape' && closeOnEscapeRef.current && !e.isComposing && !e.defaultPrevented) {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;
        const focusables = getFocusableElements(panel);
        if (focusables.length === 0) {
          e.preventDefault();
          panel.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !panel.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !panel.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);

      const idx = modalStack.lastIndexOf(token);
      if (idx !== -1) modalStack.splice(idx, 1);

      scrollLockCount = Math.max(0, scrollLockCount - 1);
      if (scrollLockCount === 0 && typeof document !== 'undefined') {
        document.body.style.overflow = previousBodyOverflow;
      }

      if (opener && opener.isConnected && modalStack.length === 0) {
        Promise.resolve().then(() => {
          if (opener.isConnected && modalStack.length === 0) {
            opener.focus();
          }
        });
      }
    };
  }, [isOpen, initialFocusRef]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      data-testid={dataTestId}
      className={overlayClassName}
      onMouseDown={(e) => {
        mouseDownOnBackdropRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        const startedOnBackdrop = mouseDownOnBackdropRef.current;
        mouseDownOnBackdropRef.current = false;
        if (closeOnBackdrop && startedOnBackdrop && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={panelClassName}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

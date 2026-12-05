import { useEffect, useRef } from 'react';
import { ButtonGlobal } from '@/components/buttonGlobal';
import {
  Backdrop,
  Body,
  Dialog,
  Footer,
  Header,
  HeaderActions,
  SheetHandle,
  TitleGroup,
} from './style';
import type { IModalGlobalProps } from './types';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ModalGlobal({
  open,
  title,
  subtitle,
  size = 'default',
  headerActions,
  footer,
  onClose,
  children,
}: IModalGlobalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      if (dialogRef.current?.contains(document.activeElement)) return;
      const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      firstFocusable?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <Backdrop $size={size} onClick={onClose} role="presentation">
      <Dialog
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        $size={size}
        onClick={(e) => e.stopPropagation()}
      >
        {size !== 'wide' ? <SheetHandle aria-hidden="true" /> : null}
        <Header $wide={size === 'wide'}>
          <TitleGroup>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </TitleGroup>
          <HeaderActions>
            {headerActions}
            <ButtonGlobal label="Fechar" onClick={onClose} />
          </HeaderActions>
        </Header>
        <Body>{children}</Body>
        {footer ? <Footer>{footer}</Footer> : null}
      </Dialog>
    </Backdrop>
  );
}

"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Top-layer modal dialog; portals to document.body so mobile taps are not blocked by the yard drawer. */
export function ModalDialog({
  className = "memory-dialog",
  labelledBy,
  onClose,
  children,
}: {
  className?: string;
  labelledBy?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onNativeClose = () => onClose();
    dialog.addEventListener("close", onNativeClose);
    return () => dialog.removeEventListener("close", onNativeClose);
  }, [onClose]);

  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === ref.current) {
      ref.current?.close();
    }
  };

  return createPortal(
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={labelledBy}
      onClick={onBackdrop}
      onCancel={(event) => {
        event.preventDefault();
        ref.current?.close();
      }}
    >
      {children}
    </dialog>,
    document.body,
  );
}
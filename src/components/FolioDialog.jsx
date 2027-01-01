import React, { useEffect, useRef } from "react";

export default function FolioDialog({
  open,
  ariaLabel,
  onClose,
  className = "",
  children,
}) {
  const dialogRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) {
      openerRef.current = document.activeElement;
      if (!el.open) {
        try {
          el.showModal();
        } catch {
          el.setAttribute("open", "");
        }
      }
    } else if (el.open) {
      el.close();
      openerRef.current?.focus?.();
    }
    return () => {
      if (el.open) {
        el.close();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className={`folio-dialog ${className}`.trim()}
      aria-label={ariaLabel}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="folio-dialog-inner">{children}</div>
    </dialog>
  );
}

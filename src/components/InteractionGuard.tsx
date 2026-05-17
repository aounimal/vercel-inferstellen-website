/*
  InteractionGuard
  ----------------
  Globally blocks browser interactions that don't belong on a premium
  portfolio site: right-click menus, native drag, and text-selection
  starts. CSS handles the visual side (`user-select: none`, image drag
  off); this catches the events that CSS alone can't prevent.

  Form fields are explicitly excluded so contact forms still work —
  the guard checks `e.target` and bails on inputs / textareas /
  contenteditable elements.
*/
import { useEffect } from 'react';

const isFormElement = (t: EventTarget | null): boolean => {
  if (!(t instanceof Element)) return false;
  return !!t.closest('input, textarea, select, [contenteditable="true"]');
};

export default function InteractionGuard() {
  useEffect(() => {
    const blockContextMenu = (e: MouseEvent) => {
      if (isFormElement(e.target)) return;
      e.preventDefault();
    };

    const blockDrag = (e: DragEvent) => {
      // Always block — there's nothing on this site that should be draggable.
      e.preventDefault();
    };

    const blockSelectStart = (e: Event) => {
      if (isFormElement(e.target)) return;
      e.preventDefault();
    };

    window.addEventListener('contextmenu', blockContextMenu);
    window.addEventListener('dragstart',   blockDrag);
    window.addEventListener('selectstart', blockSelectStart);

    return () => {
      window.removeEventListener('contextmenu', blockContextMenu);
      window.removeEventListener('dragstart',   blockDrag);
      window.removeEventListener('selectstart', blockSelectStart);
    };
  }, []);

  return null;
}

import type { Realm } from './finding';

export interface Frame {
  realm: Realm;
  close: () => void;
}

/**
 * Opens an empty hidden frame of this page. The browser fills it with its own
 * functions again. Returns nothing if the frame is blocked.
 */
export function openFrame(): Frame | undefined {
  let element: HTMLIFrameElement | undefined;
  try {
    element = document.createElement('iframe');
    element.hidden = true;
    document.body.append(element);
    const realm = element.contentWindow as Realm | null;
    if (realm?.Function) {
      const opened = element;
      return { realm, close: () => opened.remove() };
    }
  } catch {
    // Blocked. The frame may already be on the page, so it is removed below.
  }
  element?.remove();
  return undefined;
}

export type TourCardKeyAction = 'close' | 'primary' | 'secondary';

type Key = Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>;

/**
 * What a key does on a tour card. The arrows belong to the content of the step while the focus is in it:
 * a slider there needs them.
 */
export function tourCardKeyAction(event: Key, inContent: boolean): TourCardKeyAction | null {
  if (event.key === 'Escape') {
    return 'close';
  }
  if (inContent || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return null;
  }
  return event.key === 'ArrowRight' ? 'primary' : event.key === 'ArrowLeft' ? 'secondary' : null;
}

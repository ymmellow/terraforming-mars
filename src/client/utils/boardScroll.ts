import {SpaceId} from '@/common/Types';

// Scrolls the Mars or Moon board into view depending on which board `spaceId` belongs to.
// Returns the scrolled-to element, or null if it isn't present (e.g. no board on this screen).
export function scrollToSpace(spaceId: SpaceId): HTMLElement | null {
  const id = spaceId.startsWith('m') ? 'shortkey-moonBoard' : 'shortkey-board';
  const el = document.getElementById(id);
  el?.scrollIntoView({block: 'center', inline: 'center', behavior: 'auto'});
  return el;
}

// Highlights `spaceId` on whichever board holds it, for a few seconds.
export function flashSpace(spaceId: SpaceId): void {
  const regions = ['main_board', 'moon_board', 'moon_board_outer_spaces'];
  for (const region of regions) {
    const elements = document.getElementById(region)?.getElementsByClassName('board-log-highlight') ?? [];
    for (const element of Array.from(elements)) {
      if (element.getAttribute('data_log_highlight_id') === spaceId) {
        element.classList.add('highlight');
        setTimeout(() => element.classList.remove('highlight'), 3000);
        return;
      }
    }
  }
}

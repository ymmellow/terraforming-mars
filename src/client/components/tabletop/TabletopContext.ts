import {InjectionKey} from 'vue';
import {CardName} from '@/common/cards/CardName';
import {SpaceId} from '@/common/Types';

/** What the Tabletop layout shares with the player inputs inside it. */
export type TabletopContext = {
  /** The hand card the player last picked to play. */
  cardToPlay: CardName | undefined;
  /** Brings the board that holds `spaces` into view. */
  showSpaces(spaces: ReadonlyArray<SpaceId>): void;
};

/** Undefined when injected outside the Tabletop layout. */
export const TABLETOP: InjectionKey<TabletopContext> = Symbol('tabletop');

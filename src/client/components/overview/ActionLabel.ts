import {PublicPlayerModel, ViewModel} from '@/common/models/PlayerModel';
import {Phase} from '@/common/Phase';

// Labels describing the player's current state
export type ActionLabel = 'active' | 'passed' | 'next' | 'none' | 'drafting' | 'researching' | '';

const SHOW_NEXT_LABEL_MIN = 2;

/** Describes what `player` is doing at this point of the game. */
export function getActionLabel(view: ViewModel, player: PublicPlayerModel): ActionLabel {
  if (view.game.phase === Phase.DRAFTING) {
    if (player.needsToDraft) {
      return 'drafting';
    } else {
      return 'none';
    }
  } else if (view.game.phase === Phase.RESEARCH) {
    if (player.needsToResearch) {
      return 'researching';
    } else {
      return 'none';
    }
  } else if (view.game.phase === Phase.SOLAR) {
    // World Government Advisor and Terra briefly enter the Solar phase during the active player's turn.
    // Otherwise this is World Government Terraforming, where activePlayer is stale and the running
    // timer shows who is deciding.
    const activePlayerIsDeciding = view.players.some((p) => p.isActive && p.timer.running);
    if (!activePlayerIsDeciding) {
      return player.timer.running ? 'active' : 'none';
    }
  }
  if (view.game.passedPlayers.includes(player.color)) {
    return 'passed';
  }
  if (player.isActive) {
    return 'active';
  }
  const notPassedPlayers = view.players.filter(
    (p: PublicPlayerModel) => !view.game.passedPlayers.includes(p.color),
  );

  const currentPlayerIndex = notPassedPlayers.findIndex((p) => p.color === player.color);

  if (currentPlayerIndex === -1) {
    return 'none';
  }

  const prevPlayerIndex = currentPlayerIndex === 0 ? notPassedPlayers.length - 1 : currentPlayerIndex - 1;
  const isNext = notPassedPlayers[prevPlayerIndex].isActive;

  if (isNext && view.players.length > SHOW_NEXT_LABEL_MIN) {
    return 'next';
  }

  return 'none';
}

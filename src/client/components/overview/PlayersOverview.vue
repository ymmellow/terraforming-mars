<template>
  <div class="players-overview" v-if="hasPlayers" :class="{'players-overview--marsbot': playerView.game.mode === 'automa'}">
    <OverviewSettings />
    <div class="other-player" v-if="thisPlayer === undefined || playerView.game.mode !== 'solo'">
      <div v-for="(otherPlayer, index) in playersInOrder" :key="otherPlayer.color">
        <OtherPlayer v-if="thisPlayer === undefined || otherPlayer.color !== thisPlayer.color" :player="otherPlayer" :playerIndex="index" />
      </div>
    </div>
    <template v-for="(p, index) in playersInOrder" :key="p.color">
      <PlayerInfo v-if="p.marsBot === undefined"
        :player="p"
        :playerView="playerView"
        :firstForGen="getIsFirstForGen(p)"
        :actionLabel="getActionLabel(p)"
        :playerIndex="index" />
      <template v-else>
        <MarsBotRow :player="p" :marsBot="p.marsBot" :showVp="showMarsBotVp" />
        <MarsBotPanel :player="p" :marsBot="p.marsBot" :showVp="showMarsBotVp" />
      </template>
    </template>
    <div v-if="playerView.game.mode !== 'solo' && thisPlayer !== undefined" class="player-divider"></div>
    <PlayerInfo
      v-if="thisPlayer !== undefined"
      :player="thisPlayer"
      :key="thisPlayer.color"
      :playerView="playerView"
      :firstForGen="getIsFirstForGen(thisPlayer)"
      :actionLabel="getActionLabel(thisPlayer)"
      :playerIndex="-1" />
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import PlayerInfo from '@/client/components/overview/PlayerInfo.vue';
import OverviewSettings from '@/client/components/overview/OverviewSettings.vue';
import OtherPlayer from '@/client/components/OtherPlayer.vue';
import MarsBotRow from '@/client/components/automa/MarsBotRow.vue';
import MarsBotPanel from '@/client/components/automa/MarsBotPanel.vue';
import {ViewModel, PublicPlayerModel} from '@/common/models/PlayerModel';
import {ActionLabel, getActionLabel} from '@/client/components/overview/ActionLabel';
import {Phase} from '@/common/Phase';
import {Color} from '@/common/Color';

export const playerIndex = (
  color: Color,
  players: Array<PublicPlayerModel>,
): number => {
  for (let idx = 0; idx < players.length; idx++) {
    if (players[idx].color === color) {
      return idx;
    }
  }
  return -1;
};

export default defineComponent({
  name: 'PlayersOverview',
  props: {
    playerView: {
      type: Object as () => ViewModel,
      required: true,
    },
  },
  computed: {
    players(): Array<PublicPlayerModel> {
      return this.playerView.players;
    },
    thisPlayer(): PublicPlayerModel | undefined {
      return this.playerView.thisPlayer;
    },
    // TODO(kberg): Is it possible for hasPlayers to be empty? Remove this.
    hasPlayers(): boolean {
      return this.players.length > 0;
    },
    playersInOrder(): Array<PublicPlayerModel> {
      const players = this.players;
      if (this.thisPlayer === undefined) {
        return players;
      }

      let result = [];
      let currentPlayerOffset = 0;
      const currentPlayerIndex = playerIndex(
        this.thisPlayer.color,
        this.players,
      );

      // shift the array by putting the player on focus at the tail
      currentPlayerOffset = currentPlayerIndex + 1;
      result = players
        .slice(currentPlayerOffset)
        .concat(players.slice(0, currentPlayerOffset));
      // return all but the focused user
      return result.slice(0, -1);
    },
    showMarsBotVp(): boolean {
      // Hidden only while the game shows nobody's VP.
      return this.playerView.game.gameOptions.showVP !== 'none' || this.playerView.game.phase === Phase.END;
    },
  },
  components: {
    PlayerInfo,
    OverviewSettings,
    OtherPlayer,
    MarsBotRow,
    MarsBotPanel,
  },
  methods: {
    getIsFirstForGen(player: PublicPlayerModel): boolean {
      return playerIndex(player.color, this.players) === 0;
    },
    getActionLabel(player: PublicPlayerModel): ActionLabel {
      return getActionLabel(this.playerView, player);
    },
  },
});
</script>

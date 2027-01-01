<!-- One player's name, score, resources and tags on a compact panel. -->
<template>
  <section class="player-mat" :class="{'player-mat--own': own}">
    <header class="player-mat-header" :class="playerColorClass(player.color, 'bg')">
      <span class="player-mat-name">{{ playerSymbol(player.color, ' ') }}{{ player.name }}</span>
      <span v-if="first" class="player-mat-first" v-i18n>1st</span>
      <span v-if="corporations.length > 0" class="player-mat-corporation"><span v-for="name in corporations" :key="name" v-i18n>{{ name }}</span></span>
      <span v-if="statusLabel !== ''" class="player-mat-status" v-i18n>{{ statusLabel }}</span>
      <PlayerTimer v-if="view.game.gameOptions.showTimers" :timer="player.timer" :live="view.game.phase !== Phase.END" />
    </header>
    <PlayerResources :player="player" />
    <div class="player-info player-mat-footer">
      <PlayerTags :player="player" :playerView="view" :hideZeroTags="true" :isTopBar="false" />
      <button type="button" class="tabletop-button" @click="emit('showCards')" data-test="show-cards">
        {{ player.tableau.length }} <span v-i18n>played cards</span>
      </button>
    </div>
    <PlayerAlliedParty :player="player" />
  </section>
</template>

<script setup lang="ts">
import {computed} from 'vue';
import {CardType} from '@/common/cards/CardType';
import {PublicPlayerModel, ViewModel} from '@/common/models/PlayerModel';
import {Phase} from '@/common/Phase';
import {playerColorClass} from '@/common/utils/utils';
import {getCardsByType} from '@/client/utils/CardUtils';
import {playerSymbol} from '@/client/utils/playerSymbol';
import {getActionLabel} from '@/client/components/overview/ActionLabel';
import PlayerAlliedParty from '@/client/components/overview/PlayerAlliedParty.vue';
import PlayerResources from '@/client/components/overview/PlayerResources.vue';
import PlayerTags from '@/client/components/overview/PlayerTags.vue';
import PlayerTimer from '@/client/components/overview/PlayerTimer.vue';

const props = defineProps<{
  player: PublicPlayerModel;
  view: ViewModel;
  /** True when this is the mat of the player looking at the screen. */
  own: boolean;
}>();
const emit = defineEmits<{showCards: []}>();

const first = computed(() => props.view.game.mode === 'multiplayer' && props.view.players[0]?.color === props.player.color);
const corporations = computed(() => getCardsByType(props.player.tableau, [CardType.CORPORATION]).map((card) => card.name));
const statusLabel = computed(() => {
  const label = getActionLabel(props.view, props.player);
  return label === 'none' ? '' : label;
});
</script>

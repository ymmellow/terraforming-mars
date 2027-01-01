<!-- The bar at the top of the Tabletop layout: global parameters, whose turn it is, and the menu. -->
<template>
  <header class="tabletop-header">
    <span class="tabletop-generation"><span v-i18n>GEN</span> {{ game.generation }}</span>
    <div class="tabletop-parameters">
      <GlobalParameterValue :param="GlobalParameter.TEMPERATURE" :value="game.temperature" :boardName="options.boardName" />
      <GlobalParameterValue :param="GlobalParameter.OXYGEN" :value="game.oxygenLevel" :boardName="options.boardName" />
      <GlobalParameterValue :param="GlobalParameter.OCEANS" :value="game.oceans" :boardName="options.boardName" />
      <GlobalParameterValue v-if="options.expansions.venus" :param="GlobalParameter.VENUS" :value="game.venusScaleLevel" :boardName="options.boardName" />
      <MoonGlobalParameterValue v-if="game.moon" :moonData="game.moon" />
    </div>
    <ul class="tabletop-turns">
      <li v-for="player in players" :key="player.color" :class="[playerColorClass(player.color, 'bg'), {'tabletop-turn--waiting': !isBusy(player)}]">
        <strong>{{ player.name }}</strong> <span v-if="label(player) !== ''" v-i18n>{{ label(player) }}</span>
        <span v-if="isTakingActions(player)" class="tabletop-turn-count">{{ Math.min(player.actionsTakenThisRound + 1, 2) }}/2</span>
      </li>
    </ul>
    <div class="tabletop-menu">
      <button type="button" class="tabletop-menu-button" :aria-label="$t('Menu')" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen" data-test="menu">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      <div v-show="menuOpen" class="tabletop-menu-panel">
        <div class="tabletop-menu-icons">
          <LanguageIcon />
          <div class="sidebar-item sidebar-item--info">
            <i class="sidebar-icon sidebar-icon--info" :class="{'sidebar-item--is-active': infoOpen}" :title="$t('game setup details')" @click="infoOpen = !infoOpen"></i>
            <InfoPanel v-if="infoOpen" :gameOptions="options" :gameMode="game.mode" :lastSoloGeneration="game.lastSoloGeneration" :deckSize="game.deckSize" :discardPileSize="game.discardPileSize" :otherDeckSizes="game.otherDeckSizes" @close="infoOpen = false" />
          </div>
          <a href="help" target="_blank"><div class="sidebar-item sidebar-item--help"><i class="sidebar-icon sidebar-icon--help" :title="$t('player aid')"></i></div></a>
          <PreferencesIcon />
        </div>
        <button type="button" class="tabletop-button" @click="useClassicLayout" v-i18n>Classic layout</button>
        <a :href="'/spectator?id=' + game.spectatorId" target="_blank" rel="noopener noreferrer" v-i18n>Spectator link</a>
        <PurgeWarning :expectedPurgeTimeMs="game.expectedPurgeTimeMs" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue';
import {GlobalParameter} from '@/common/GlobalParameter';
import {PlayerViewModel, PublicPlayerModel} from '@/common/models/PlayerModel';
import {Phase} from '@/common/Phase';
import {playerColorClass} from '@/common/utils/utils';
import {PreferencesManager} from '@/client/utils/PreferencesManager';
import GlobalParameterValue from '@/client/components/GlobalParameterValue.vue';
import InfoPanel from '@/client/components/InfoPanel.vue';
import LanguageIcon from '@/client/components/LanguageIcon.vue';
import PreferencesIcon from '@/client/components/PreferencesIcon.vue';
import PurgeWarning from '@/client/components/common/PurgeWarning.vue';
import MoonGlobalParameterValue from '@/client/components/moon/MoonGlobalParameterValue.vue';
import {getActionLabel} from '@/client/components/overview/ActionLabel';

const props = defineProps<{view: PlayerViewModel}>();

const menuOpen = ref(false);
const infoOpen = ref(false);
const game = computed(() => props.view.game);
const options = computed(() => props.view.game.gameOptions);
const players = computed(() => props.view.players);

function label(player: PublicPlayerModel): string {
  const actionLabel = getActionLabel(props.view, player);
  return actionLabel === 'none' ? '' : actionLabel;
}

function isBusy(player: PublicPlayerModel): boolean {
  return ['active', 'drafting', 'researching'].includes(label(player));
}

function isTakingActions(player: PublicPlayerModel): boolean {
  return game.value.phase === Phase.ACTION && label(player) === 'active';
}

function useClassicLayout() {
  PreferencesManager.INSTANCE.set('classic_layout', true);
}
</script>

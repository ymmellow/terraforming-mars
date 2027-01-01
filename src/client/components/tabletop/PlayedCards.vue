<!-- Every card a player has in play, over the game screen. -->
<template>
  <PopupPanel class="played-cards-popup" @close="emit('close')">
    <template #header>
      <h2>{{ player.name }} <span v-i18n>played cards</span></h2>
    </template>
    <div class="tabletop-cards">
      <div v-for="card in cards" :key="card.name" class="cardbox">
        <Card :card="card" :actionUsed="isCardActivated(card, player)" :cubeColor="player.color" />
      </div>
    </div>
    <template v-if="player.selfReplicatingRobotsCards.length > 0">
      <h3 v-i18n>Self-replicating Robots cards</h3>
      <div class="tabletop-cards">
        <div v-for="card in player.selfReplicatingRobotsCards" :key="card.name" class="cardbox">
          <Card :card="card" />
        </div>
      </div>
    </template>
    <template v-if="player.underworldData.tokens.length > 0">
      <h3 v-i18n>Claimed Underground Resource Tokens</h3>
      <UndergroundTokens :underworldData="player.underworldData" />
    </template>
  </PopupPanel>
</template>

<script setup lang="ts">
import {computed} from 'vue';
import {CardType} from '@/common/cards/CardType';
import {CardModel} from '@/common/models/CardModel';
import {PublicPlayerModel} from '@/common/models/PlayerModel';
import {sortActiveCards} from '@/client/utils/ActiveCardsSortingOrder';
import {getCardsByType, isCardActivated} from '@/client/utils/CardUtils';
import Card from '@/client/components/card/Card.vue';
import PopupPanel from '@/client/components/common/PopupPanel.vue';
import UndergroundTokens from '@/client/components/underworld/UndergroundTokens.vue';

const props = defineProps<{player: PublicPlayerModel}>();
const emit = defineEmits<{close: []}>();

const cards = computed((): ReadonlyArray<CardModel> => {
  const tableau = props.player.tableau;
  return [
    ...getCardsByType(tableau, [CardType.CORPORATION]),
    ...getCardsByType(tableau, [CardType.CEO]),
    ...sortActiveCards(getCardsByType(tableau, [CardType.ACTIVE])),
    ...getCardsByType(tableau, [CardType.PRELUDE, CardType.AUTOMATED]),
    ...getCardsByType(tableau, [CardType.EVENT]),
  ];
});
</script>

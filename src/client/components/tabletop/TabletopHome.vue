<!-- The player's view of the game on one fixed screen. Phones show one tab of it at a time. -->
<template>
  <div id="player-home" class="tabletop" :class="[compact ? `tabletop--compact tabletop--tab-${tab}` : 'tabletop--wide', {'tabletop--choosing': choosing, 'tabletop--drafting': game.phase === Phase.DRAFTING, 'tabletop--setup': isSetup}]">
    <TabletopHeader :view="playerView" />

    <main v-if="isSetup" class="tabletop-setup tabletop-scroll">
      <PlayerSetupView :playerView="playerView" :tileView="tileView" @toggleTileView="tileView = nextTileView(tileView)" />
    </main>

    <main v-else ref="body" class="tabletop-body tabletop-scroll">
      <div class="tabletop-others tabletop-scroll">
        <template v-for="player in others" :key="player.color">
          <template v-if="player.marsBot !== undefined">
            <MarsBotRow :player="player" :marsBot="player.marsBot" :showVp="showMarsBotVp" />
            <MarsBotPanel :player="player" :marsBot="player.marsBot" :showVp="showMarsBotVp" />
          </template>
          <PlayerMat v-else :player="player" :view="playerView" :own="false" @showCards="cardsOf = player.color" />
        </template>
      </div>
      <TurnRecap class="tabletop-recap" :view="playerView" @openLog="openLog" @spaceClicked="showSpaceFromLog" />

      <section class="tabletop-stage">
        <nav class="tabletop-stage-tabs">
          <button v-for="item in stages" :key="item.id" type="button" :class="{'tabletop-stage-tab--selected': shownStage === item.id, 'tabletop-stage-tab--log': item.id === 'log'}" @click="stage = item.id" :data-test="'stage-' + item.id" v-i18n>{{ item.title }}</button>
          <button v-if="compact && shownStage === 'board'" type="button" class="tabletop-stage-zoom" @click="wholeBoard = !wholeBoard" :aria-pressed="wholeBoard" v-i18n>Whole board</button>
        </nav>
        <ScaledPane v-show="shownStage === 'board'" :focus="compact && !wholeBoard ? '#main_board .board-space' : undefined">
          <Board
            :spaces="game.spaces"
            :expansions="game.gameOptions.expansions"
            :venusScaleLevel="game.venusScaleLevel"
            :boardName="game.gameOptions.boardName"
            :oceans_count="game.oceans"
            :oxygen_level="game.oxygenLevel"
            :temperature="game.temperature"
            :altVenusBoard="game.gameOptions.altVenusBoard"
            :aresData="game.aresData"
            :tileView="tileView"
            @toggleTileView="tileView = nextTileView(tileView)"
            id="shortkey-board" />
        </ScaledPane>
        <ScaledPane v-if="game.moon" v-show="shownStage === 'moon'">
          <MoonBoard :model="game.moon" :tileView="tileView" id="shortkey-moonBoard" />
        </ScaledPane>
        <div v-if="game.mode !== 'solo'" v-show="shownStage === 'goals'" class="tabletop-stage-page tabletop-scroll">
          <Milestones :milestones="game.milestones" />
          <Awards :awards="game.awards" />
        </div>
        <ScaledPane v-if="game.colonies.length > 0" v-show="shownStage === 'colonies'" :scrolls="true" class="tabletop-stage-page tabletop-scroll tabletop-stage-page--colonies">
          <div class="colonies-fleets-cont">
            <div class="colonies-player-fleets" v-for="player in playerView.players" :key="player.color">
              <div v-for="idx in Math.max(player.fleetSize - player.tradesThisGeneration, 0)" :key="idx" :class="'colonies-fleet colonies-fleet-' + player.color"></div>
            </div>
          </div>
          <div class="player-home-colony-cont">
            <div class="player-home-colony" v-for="colony in game.colonies" :key="colony.name">
              <Colony :colony="colony" :active="colony.isActive" />
            </div>
          </div>
        </ScaledPane>
        <ScaledPane v-if="game.turmoil" v-show="shownStage === 'turmoil'" :scrolls="true" class="tabletop-stage-page tabletop-scroll tabletop-stage-page--turmoil">
          <Turmoil :turmoil="game.turmoil" />
        </ScaledPane>
        <ScaledPane v-if="game.gameOptions.expansions.pathfinders" v-show="shownStage === 'pathfinders'" :scrolls="true" class="tabletop-stage-page tabletop-scroll tabletop-stage-page--pathfinders">
          <PlanetaryTracks :tracks="game.pathfinders" :gameOptions="game.gameOptions" />
        </ScaledPane>
        <ScaledPane v-if="game.gameOptions.expansions.deltaProject" v-show="shownStage === 'delta'" :scrolls="true" class="tabletop-stage-page tabletop-scroll tabletop-stage-page--delta">
          <DeltaProjectBoard :players="playerView.players" />
        </ScaledPane>
        <div v-show="shownStage === 'log'" class="tabletop-stage-page tabletop-stage-page--log">
          <LogPanel :viewModel="playerView" :step="game.step" @spaceClicked="showSpaceFromLog" />
        </div>
      </section>

      <section ref="actions" class="tabletop-actions tabletop-scroll">
        <button v-if="canChoose" type="button" class="tabletop-button tabletop-peek" @click="peeking = !peeking" data-test="peek">
          <span v-if="peeking" v-i18n>Back to the cards</span>
          <span v-else v-i18n>Look at the board</span>
        </button>
        <div v-if="game.phase === Phase.END">
          <p v-i18n>This game is over!</p>
          <a :href="'the-end?id=' + playerView.id" v-i18n>Go to game results</a>
        </div>
        <WaitingFor v-else :playerView="playerView" :waitingfor="playerView.waitingFor" :requestId="playerView.requestId" />
        <div v-if="playerView.draftedCards.length > 0" class="tabletop-drafted">
          <strong v-i18n>Drafted cards</strong>
          <div class="tabletop-cards">
            <div v-for="card in playerView.draftedCards" :key="card.name" class="cardbox">
              <Card :card="card" />
            </div>
          </div>
        </div>
      </section>

      <PlayerMat class="tabletop-own" :player="thisPlayer" :view="playerView" :own="true" @showCards="cardsOf = thisPlayer.color" />

      <section class="tabletop-hand" id="shortkey-hand">
        <header class="tabletop-hand-header">
          <strong v-i18n>Cards In Hand</strong> {{ hand.length }}
          <CardSortButtons v-model:sortOrder="handSortOrder" />
        </header>
        <SortableCards class="tabletop-hand-cards tabletop-scroll" :playerId="playerView.id" :cards="hand" :notPlayable="notPlayable" v-model:sortOrder="handSortOrder" @cardClicked="playFromHand" />
      </section>
    </main>

    <nav v-if="compact && !isSetup" class="tabletop-tabs">
      <button v-for="item in TABS" :key="item.id" type="button" :class="{'tabletop-tab--selected': tab === item.id}" @click="tab = item.id" :data-test="'tab-' + item.id">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="item.icon" /></svg>
        <span class="tabletop-tab-title"><span v-i18n>{{ item.title }}</span><span v-if="item.id === 'hand'">({{ hand.length }})</span></span>
      </button>
    </nav>

    <PlayedCards v-if="shownPlayer !== undefined" :player="shownPlayer" @close="cardsOf = undefined" />
    <KeyboardShortcuts v-if="shortcutsOpen" @close="shortcutsOpen = false" />
  </div>
</template>

<script setup lang="ts">
import {computed, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, watch} from 'vue';
import {CardName} from '@/common/cards/CardName';
import {Color} from '@/common/Color';
import {CardModel} from '@/common/models/CardModel';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import {Phase} from '@/common/Phase';
import {SpaceType} from '@/common/boards/SpaceType';
import {SpaceId} from '@/common/Types';
import {flashSpace} from '@/client/utils/boardScroll';
import {setDocumentTitle} from '@/client/utils/documentTitle';
import {SortOrder} from '@/client/utils/SortOrder';
import Awards from '@/client/components/Awards.vue';
import Board from '@/client/components/Board.vue';
import {nextTileView, TileView} from '@/client/components/board/TileView';
import Card from '@/client/components/card/Card.vue';
import CardSortButtons from '@/client/components/CardSortButtons.vue';
import Colony from '@/client/components/colonies/Colony.vue';
import DeltaProjectBoard from '@/client/components/delta/DeltaProjectBoard.vue';
import {KeyboardNavigation} from '@/client/components/KeyboardNavigation';
import KeyboardShortcuts from '@/client/components/KeyboardShortcuts.vue';
import LogPanel from '@/client/components/logpanel/LogPanel.vue';
import MarsBotPanel from '@/client/components/automa/MarsBotPanel.vue';
import MarsBotRow from '@/client/components/automa/MarsBotRow.vue';
import Milestones from '@/client/components/Milestones.vue';
import MoonBoard from '@/client/components/moon/MoonBoard.vue';
import PlanetaryTracks from '@/client/components/pathfinders/PlanetaryTracks.vue';
import PlayerSetupView from '@/client/components/PlayerSetupView.vue';
import SortableCards from '@/client/components/SortableCards.vue';
import Turmoil from '@/client/components/turmoil/Turmoil.vue';
import WaitingFor from '@/client/components/WaitingFor.vue';
import PlayedCards from '@/client/components/tabletop/PlayedCards.vue';
import PlayerMat from '@/client/components/tabletop/PlayerMat.vue';
import ScaledPane from '@/client/components/tabletop/ScaledPane.vue';
import TabletopHeader from '@/client/components/tabletop/TabletopHeader.vue';
import {TABLETOP, TabletopContext} from '@/client/components/tabletop/TabletopContext';
import TurnRecap from '@/client/components/tabletop/TurnRecap.vue';

type Stage = 'board' | 'moon' | 'goals' | 'colonies' | 'turmoil' | 'pathfinders' | 'delta' | 'log';
type Tab = 'board' | 'hand' | 'players' | 'log';

const TABS: ReadonlyArray<{id: Tab, title: string, icon: string}> = [
  {id: 'board', title: 'Board', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z'},
  {id: 'hand', title: 'Cards', icon: 'M8 7h11v14H8zM5 17V3h11'},
  {id: 'players', title: 'Players', icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 010 7M19 14c2 1 3 4 3 7'},
  {id: 'log', title: 'Log', icon: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'},
];

// Below this size the whole table no longer fits on the screen.
const WIDE_MIN_WIDTH = 1000;
const WIDE_MIN_HEIGHT = 560;

const props = defineProps<{playerView: PlayerViewModel}>();

const body = ref<HTMLElement>();
const actions = ref<HTMLElement>();
const compact = ref(isCompact());
const tab = ref<Tab>('board');
const stage = ref<Stage>('board');
const wholeBoard = ref(false);
const peeking = ref(false);
const tileView = ref<TileView>('show');
const handSortOrder = ref<SortOrder>();
const cardsOf = ref<Color>();
const shortcutsOpen = ref(false);

const game = computed(() => props.playerView.game);
const thisPlayer = computed(() => props.playerView.thisPlayer);
const isSetup = computed(() => thisPlayer.value.tableau.length === 0);
const showMarsBotVp = computed(() => game.value.gameOptions.showVP !== 'none' || game.value.phase === Phase.END);
const shownPlayer = computed(() => props.playerView.players.find((player) => player.color === cardsOf.value));

/** The other players, starting with the one who plays after this player. */
const others = computed(() => {
  const players = props.playerView.players;
  const own = players.findIndex((player) => player.color === thisPlayer.value.color);
  return [...players.slice(own + 1), ...players.slice(0, Math.max(own, 0))];
});

const stages = computed(() => {
  const {colonies, gameOptions, mode, moon, turmoil} = game.value;
  const all: ReadonlyArray<{id: Stage, title: string, used: boolean}> = [
    {id: 'board', title: 'Board', used: true},
    {id: 'moon', title: 'Moon', used: moon !== undefined},
    {id: 'goals', title: 'Milestones & Awards', used: mode !== 'solo'},
    {id: 'colonies', title: 'Colonies', used: colonies.length > 0},
    {id: 'turmoil', title: 'Turmoil', used: turmoil !== undefined},
    {id: 'pathfinders', title: 'Pathfinders', used: gameOptions.expansions.pathfinders},
    {id: 'delta', title: 'Delta Project', used: gameOptions.expansions.deltaProject},
    {id: 'log', title: 'Log', used: true},
  ];
  return all.filter((item) => item.used);
});
/** The stage on the screen. On phones the log has a tab of its own. */
const shownStage = computed((): Stage => {
  if (!compact.value) {
    return stage.value;
  }
  if (tab.value === 'log') {
    return 'log';
  }
  return stage.value === 'log' ? 'board' : stage.value;
});

/** True when the player is choosing among cards, as in a draft. */
const canChoose = computed(() => props.playerView.waitingFor?.type === 'card');
const choosing = computed(() => canChoose.value && !peeking.value);

const hand = computed((): Array<CardModel> => [
  ...props.playerView.preludeCardsInHand,
  ...props.playerView.ceoCardsInHand,
  ...props.playerView.cardsInHand,
]);
/** Project cards this player can't play this turn. Empty outside their turn. */
const notPlayable = computed((): ReadonlySet<CardName> => {
  const input = props.playerView.waitingFor;
  if (input?.type !== 'or') {
    return new Set();
  }
  const playable = new Set(input.options.flatMap((option) => option.type === 'projectCard' ? option.cards : [])
    .filter((card) => !card.isDisabled)
    .map((card) => card.name));
  return new Set(props.playerView.cardsInHand.map((card) => card.name).filter((name) => !playable.has(name)));
});

const context: TabletopContext = reactive({
  cardToPlay: undefined,
  showSpaces(spaces: ReadonlyArray<SpaceId>) {
    const moon = spaces.some((space) => space.startsWith('m'));
    stage.value = moon ? 'moon' : 'board';
    if (!moon) {
      const onMars = new Set(game.value.spaces.filter((space) => space.spaceType !== SpaceType.COLONY).map((space) => space.id));
      wholeBoard.value = spaces.some((space) => !onMars.has(space));
    }
    // After the inputs have settled, since picking an option can scroll too.
    window.setTimeout(() => {
      if (compact.value && body.value !== undefined) {
        body.value.scrollTop = 0;
      }
    });
  },
});
provide(TABLETOP, context);

watch(() => props.playerView, () => {
  context.cardToPlay = undefined;
  peeking.value = false;
  // Back to the top, where phones show what just happened.
  if (compact.value && body.value !== undefined) {
    body.value.scrollTop = 0;
  }
});

async function playFromHand(cardName: CardName) {
  if (notPlayable.value.has(cardName) || props.playerView.waitingFor?.type !== 'or') {
    return;
  }
  // Clearing it first lets the player pick the same card again.
  context.cardToPlay = undefined;
  await nextTick();
  context.cardToPlay = cardName;
  if (compact.value) {
    tab.value = 'board';
    await nextTick();
    actions.value?.scrollIntoView({block: 'start'});
  }
}

function openLog() {
  tab.value = 'log';
  stage.value = 'log';
}

async function showSpaceFromLog(spaceId: SpaceId) {
  tab.value = 'board';
  peeking.value = true;
  context.showSpaces([spaceId]);
  await nextTick();
  flashSpace(spaceId);
}

function isCompact(): boolean {
  return window.innerWidth < WIDE_MIN_WIDTH || window.innerHeight < WIDE_MIN_HEIGHT;
}

function onResize() {
  compact.value = isCompact();
}

function onKeydown(event: KeyboardEvent) {
  if (event.target instanceof HTMLInputElement) {
    return;
  }
  if (event.key === '?') {
    shortcutsOpen.value = !shortcutsOpen.value;
    return;
  }
  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  switch (event.code) {
  case KeyboardNavigation.GAMEBOARD:
    tab.value = 'board';
    stage.value = 'board';
    break;
  case KeyboardNavigation.PLAYERSOVERVIEW:
    tab.value = 'players';
    break;
  case KeyboardNavigation.HAND:
    tab.value = 'hand';
    break;
  case KeyboardNavigation.COLONIES:
    if (game.value.colonies.length > 0) {
      tab.value = 'board';
      stage.value = 'colonies';
    }
    break;
  }
}

// The other screens are built for a fixed width, so the page only fits phones while this one is open.
const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
const previousViewport = viewport?.content;

onMounted(() => {
  viewport?.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
  setDocumentTitle(game.value.name);
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeydown);
  onResize();
});
onBeforeUnmount(() => {
  if (previousViewport !== undefined) {
    viewport?.setAttribute('content', previousViewport);
  }
  window.removeEventListener('resize', onResize);
  window.removeEventListener('keydown', onKeydown);
});
</script>

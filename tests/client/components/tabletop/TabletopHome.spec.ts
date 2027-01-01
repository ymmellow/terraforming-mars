import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import PlayerSetupView from '@/client/components/PlayerSetupView.vue';
import SortableCards from '@/client/components/SortableCards.vue';
import TabletopHome from '@/client/components/tabletop/TabletopHome.vue';
import {globalConfig} from '../getLocalVue';
import {useFakeLocalStorage} from '../FakeLocalStorage';
import {fakePlayerViewModel, fakePublicPlayerModel} from '../testHelpers';

describe('TabletopHome', () => {
  useFakeLocalStorage();

  const width = window.innerWidth;

  afterEach(() => {
    window.innerWidth = width;
  });

  function mountAt(innerWidth: number, overrides: Partial<PlayerViewModel> = {}) {
    window.innerWidth = innerWidth;
    const thisPlayer = fakePublicPlayerModel({tableau: [{name: CardName.ECOLINE}]});
    return shallowMount(TabletopHome, {
      ...globalConfig,
      props: {
        playerView: fakePlayerViewModel({thisPlayer, players: [thisPlayer], ...overrides}),
      },
    });
  }

  it('shows the setup before the player has a corporation', () => {
    const wrapper = mountAt(1440, {thisPlayer: fakePublicPlayerModel()});
    expect(wrapper.findComponent(PlayerSetupView).exists()).to.be.true;
  });

  it('shows no tabs on a wide screen', () => {
    expect(mountAt(1440).find('[data-test=tab-hand]').exists()).to.be.false;
  });

  it('switches tabs on a phone', async () => {
    const wrapper = mountAt(390);
    expect(wrapper.classes()).to.include('tabletop--tab-board');
    await wrapper.find('[data-test=tab-hand]').trigger('click');
    expect(wrapper.classes()).to.include('tabletop--tab-hand');
  });

  it('gives cards to choose from the place of the board, until the player looks at it', async () => {
    const wrapper = mountAt(1440, {
      waitingFor: {
        type: 'card', title: 'Select a card to keep', buttonLabel: 'Select', cards: [{name: CardName.ANTS}],
        max: 1, min: 1, showOnlyInLearnerMode: false, selectBlueCardAction: false, showOwner: false, showSelectAll: false,
      },
    });
    expect(wrapper.classes()).to.include('tabletop--choosing');
    await wrapper.find('[data-test=peek]').trigger('click');
    expect(wrapper.classes()).not.to.include('tabletop--choosing');
  });

  it('marks hand cards that cannot be played', () => {
    const wrapper = mountAt(1440, {
      cardsInHand: [{name: CardName.ANTS}, {name: CardName.BIRDS}, {name: CardName.CARTEL}],
      waitingFor: {
        type: 'or', title: 'Take your first action', buttonLabel: 'Save',
        options: [{
          type: 'projectCard', title: 'Play project card', buttonLabel: 'Play card', cards: [{name: CardName.ANTS}, {name: CardName.BIRDS, isDisabled: true}],
          paymentOptions: {}, microbes: 0, floaters: 0, lunaArchivesScience: 0, spireScience: 0, seeds: 0, auroraiData: 0, graphene: 0, kuiperAsteroids: 0,
        }],
      },
    });
    expect(Array.from(wrapper.findComponent(SortableCards).props('notPlayable') ?? [])).to.have.members([CardName.BIRDS, CardName.CARTEL]);
  });
});

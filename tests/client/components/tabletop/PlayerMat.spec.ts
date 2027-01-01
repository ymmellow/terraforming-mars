import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import PlayerMat from '@/client/components/tabletop/PlayerMat.vue';
import {globalConfig} from '../getLocalVue';
import {fakePlayerViewModel, fakePublicPlayerModel} from '../testHelpers';

describe('PlayerMat', () => {
  it('shows the corporation and opens the played cards', async () => {
    const player = fakePublicPlayerModel({name: 'Robin', tableau: [{name: CardName.ECOLINE}, {name: CardName.ANTS}]});
    const wrapper = shallowMount(PlayerMat, {
      ...globalConfig,
      props: {player, view: fakePlayerViewModel({players: [player], thisPlayer: player}), own: false},
    });
    expect(wrapper.find('.player-mat-name').text()).to.include('Robin');
    expect(wrapper.find('.player-mat-corporation').text()).to.eq(CardName.ECOLINE);
    await wrapper.find('[data-test=show-cards]').trigger('click');
    expect(wrapper.emitted('showCards')).to.have.length(1);
  });
});

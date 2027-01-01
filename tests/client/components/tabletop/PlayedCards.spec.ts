import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import Card from '@/client/components/card/Card.vue';
import PlayedCards from '@/client/components/tabletop/PlayedCards.vue';
import {globalConfig} from '../getLocalVue';
import {fakePublicPlayerModel} from '../testHelpers';

describe('PlayedCards', () => {
  it('shows every played card, the corporation first', () => {
    const wrapper = mount(PlayedCards, {
      global: {...globalConfig.global, stubs: {Card: true}},
      props: {player: fakePublicPlayerModel({tableau: [{name: CardName.ASTEROID}, {name: CardName.ANTS}, {name: CardName.ECOLINE}]})},
    });
    const names = wrapper.findAllComponents(Card).map((card) => card.props('card').name);
    expect(names).to.deep.eq([CardName.ECOLINE, CardName.ANTS, CardName.ASTEROID]);
  });
});

import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {Phase} from '@/common/Phase';
import TabletopHeader from '@/client/components/tabletop/TabletopHeader.vue';
import {globalConfig} from '../getLocalVue';
import {fakeGameModel, fakePlayerViewModel, fakePublicPlayerModel} from '../testHelpers';

describe('TabletopHeader', () => {
  it('shows which action the active player is on', () => {
    const active = fakePublicPlayerModel({name: 'Robin', color: 'red', isActive: true, actionsTakenThisRound: 1});
    const thisPlayer = fakePublicPlayerModel({color: 'blue'});
    const wrapper = shallowMount(TabletopHeader, {
      ...globalConfig,
      props: {view: fakePlayerViewModel({players: [active, thisPlayer], thisPlayer, game: fakeGameModel({phase: Phase.ACTION})})},
    });
    expect(wrapper.findAll('.tabletop-turn-count').map((e) => e.text())).to.deep.eq(['2/2']);
  });
});

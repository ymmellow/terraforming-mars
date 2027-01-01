import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import ScaledPane from '@/client/components/tabletop/ScaledPane.vue';
import {globalConfig} from '../getLocalVue';

describe('ScaledPane', () => {
  it('renders its content', () => {
    const wrapper = mount(ScaledPane, {...globalConfig, slots: {default: 'the board'}});
    expect(wrapper.text()).to.eq('the board');
  });
});

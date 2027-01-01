import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {Color} from '@/common/Color';
import {LogMessage} from '@/common/logs/LogMessage';
import {LogMessageDataType} from '@/common/logs/LogMessageDataType';
import {LogMessageType} from '@/common/logs/LogMessageType';
import LogMessageComponent from '@/client/components/logpanel/LogMessageComponent.vue';
import TurnRecap from '@/client/components/tabletop/TurnRecap.vue';
import {ClientLog} from '@/client/utils/ClientLog';
import {PlayerId} from '@/common/Types';
import {globalConfig} from '../getLocalVue';
import {fakePlayerViewModel, fakePublicPlayerModel} from '../testHelpers';

describe('TurnRecap', () => {
  const message = (color: Color, text: string) =>
    new LogMessage(LogMessageType.DEFAULT, '${0} ' + text, [{type: LogMessageDataType.PLAYER, value: color}]);
  const messages = [
    message('red', 'old'),
    message('blue', 'mine'),
    message('red', 'played'),
    message('red', 'passed'),
  ];

  for (const run of [
    {name: 'while waiting', isActive: false, extra: [], expected: ['${0} played', '${0} passed']},
    {name: 'after the first action of a turn', isActive: true, extra: [message('blue', 'acted')], expected: ['${0} played', '${0} passed']},
    {name: 'right after a turn', isActive: false, extra: [message('blue', 'acted')], expected: []},
  ] as const) {
    it('shows what others did ' + run.name, () => {
      const id = `p-${run.name}` as PlayerId;
      ClientLog.for(id).messages = [...messages, ...run.extra];
      const thisPlayer = fakePublicPlayerModel({color: 'blue', isActive: run.isActive});
      const wrapper = shallowMount(TurnRecap, {
        ...globalConfig,
        props: {view: fakePlayerViewModel({id, thisPlayer})},
      });
      const shown = wrapper.findAllComponents(LogMessageComponent).map((c) => (c.props('message') as LogMessage).message);
      expect(shown).to.deep.eq(run.expected);
    });
  }
});

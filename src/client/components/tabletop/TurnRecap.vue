<!-- What the other players did since this player's last turn. -->
<template>
  <section class="turn-recap">
    <header class="turn-recap-header">
      <strong v-i18n>Since your last turn</strong>
      <button type="button" class="tabletop-link" @click="emit('openLog')" v-i18n>Full log</button>
    </header>
    <ul v-if="messages.length > 0" class="tabletop-scroll">
      <LogMessageComponent
        v-for="(message, index) in messages"
        :key="index"
        :message="message"
        :viewModel="view"
        @click="emit('openLog')"
        @spaceClicked="emit('spaceClicked', $event)" />
    </ul>
    <p v-else class="turn-recap-empty" v-i18n>Nothing new yet</p>
  </section>
</template>

<script setup lang="ts">
import {computed, reactive} from 'vue';
import {LogMessage} from '@/common/logs/LogMessage';
import {LogMessageDataType} from '@/common/logs/LogMessageDataType';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import {SpaceId} from '@/common/Types';
import {ClientLog} from '@/client/utils/ClientLog';
import LogMessageComponent from '@/client/components/logpanel/LogMessageComponent.vue';

const props = defineProps<{view: PlayerViewModel}>();
const emit = defineEmits<{
  openLog: [];
  spaceClicked: [spaceId: SpaceId];
}>();

const log = computed(() => reactive(ClientLog.for(props.view.id)));

/* True when `message` reports something this player did. Private messages do, such as the cards they bought. */
function isOwn(message: LogMessage): boolean {
  if (message.playerId !== undefined) {
    return true;
  }
  const subject = message.data[0];
  return subject?.type === LogMessageDataType.PLAYER && subject.value === props.view.thisPlayer.color;
}

const messages = computed(() => {
  const all = log.value.messages;
  let end = all.length;
  // During this player's turn, the log ends with what they already did this turn.
  if (props.view.thisPlayer.isActive) {
    while (end > 0 && isOwn(all[end - 1])) {
      end--;
    }
  }
  let start = end;
  while (start > 0 && !isOwn(all[start - 1])) {
    start--;
  }
  return all.slice(start, end);
});
</script>

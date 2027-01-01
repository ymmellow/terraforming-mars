<template>
  <span class="gotomap-cont">
    &nbsp;&nbsp;<span @click="onclick" v-i18n>go to map</span>
  </span>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import {SelectSpaceModel} from '@/common/models/PlayerInputModel';
import {TABLETOP, TabletopContext} from '@/client/components/tabletop/TabletopContext';
import {scrollToSpace} from '@/client/utils/boardScroll';

export default defineComponent({
  name: 'GoToMap',
  inject: {
    tabletop: {
      from: TABLETOP,
      default: undefined,
    },
  },
  props: {
    playerinput: {
      type: Object as () => SelectSpaceModel,
      required: true,
    },
  },
  methods: {
    onclick(event: MouseEvent) {
      (this.tabletop as unknown as TabletopContext | undefined)?.showSpaces(this.playerinput.spaces);
      if (scrollToSpace(this.playerinput.spaces?.[0] ?? '00') !== null) {
        event.preventDefault();
      }
    },
  },
});

</script>

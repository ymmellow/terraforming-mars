<!-- Shrinks or enlarges its content to fit the space it is given. -->
<template>
  <div ref="frame" class="scaled-pane" :class="{'scaled-pane--scrolls': scrolls}">
    <div class="scaled-pane-spacer" :style="spacer"></div>
    <div ref="content" class="scaled-pane-content" :style="{transform}">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref, watch} from 'vue';

const props = withDefaults(defineProps<{
  /** CSS selector of the part of the content to fill the pane with. Undefined fits the whole content. */
  focus?: string;
  maxScale?: number;
  /** True to fit only the width of the content, and scroll to see the rest. */
  scrolls?: boolean;
}>(), {
  focus: undefined,
  maxScale: 1.4,
  scrolls: false,
});

type Box = {left: number, top: number, width: number, height: number};

const FOCUS_MARGIN = 6;
// Text is hard to read when content that scrolls shrinks further.
const MIN_SCROLLING_SCALE = 0.6;

const frame = ref<HTMLElement>();
const content = ref<HTMLElement>();
const transform = ref('');
/** Reserves the room of the scaled content, which takes none by itself. */
const spacer = ref<{width: string, height: string}>();
let scale = 1;
let observer: ResizeObserver | undefined;

/* The part of `el` to show, in its own unscaled pixels. */
function boxToShow(el: HTMLElement): Box {
  const whole = {left: 0, top: 0, width: el.offsetWidth, height: el.offsetHeight};
  const parts = props.focus === undefined ? [] : Array.from(el.querySelectorAll(props.focus));
  if (parts.length === 0) {
    return whole;
  }
  const origin = el.getBoundingClientRect();
  const rects = parts.map((part) => part.getBoundingClientRect());
  const left = (Math.min(...rects.map((r) => r.left)) - origin.left) / scale - FOCUS_MARGIN;
  const top = (Math.min(...rects.map((r) => r.top)) - origin.top) / scale - FOCUS_MARGIN;
  const right = (Math.max(...rects.map((r) => r.right)) - origin.left) / scale + FOCUS_MARGIN;
  const bottom = (Math.max(...rects.map((r) => r.bottom)) - origin.top) / scale + FOCUS_MARGIN;
  return {left, top, width: right - left, height: bottom - top};
}

function fit() {
  const pane = frame.value;
  const el = content.value;
  if (pane === undefined || el === undefined || pane.clientWidth === 0 || el.offsetWidth === 0) {
    return;
  }
  if (props.scrolls) {
    scale = Math.min(Math.max(pane.clientWidth / el.offsetWidth, MIN_SCROLLING_SCALE), 1);
    transform.value = `scale(${scale})`;
    spacer.value = {width: `${el.offsetWidth * scale}px`, height: `${el.offsetHeight * scale}px`};
    return;
  }
  const box = boxToShow(el);
  const next = Math.min(pane.clientWidth / box.width, pane.clientHeight / box.height, props.maxScale);
  const x = (pane.clientWidth - box.width * next) / 2 - box.left * next;
  const y = (pane.clientHeight - box.height * next) / 2 - box.top * next;
  scale = next;
  transform.value = `translate(${x}px, ${y}px) scale(${next})`;
}

watch(() => props.focus, fit);

onMounted(() => {
  if (frame.value === undefined || content.value === undefined || typeof ResizeObserver === 'undefined') {
    return;
  }
  observer = new ResizeObserver(fit);
  observer.observe(frame.value);
  observer.observe(content.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

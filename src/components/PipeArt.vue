<script setup lang="ts">
// A small diagram, never a photo or an assertion about a particular brand.
import { computed, useId } from 'vue'

const props = defineProps<{ id: number }>()
const uid = 'pipe-' + useId()
const paint = (key: string) => 'url(#' + uid + key + ')'
const variant = computed(() => {
  if ([1, 2, 8].includes(props.id)) return 'straight'
  if (props.id === 3 || props.id === 4) return 'bend'
  if (props.id === 5 || props.id === 10) return 'tee'
  if (props.id === 6) return 'socket'
  return props.id === 7 ? 'cap' : 'valve'
})
</script>

<template>
  <svg class="pipe" viewBox="0 0 76 76" aria-hidden="true">
    <defs>
      <linearGradient :id="uid+'body'" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="#c45324"/><stop offset=".14" stop-color="#f18a50"/>
        <stop offset=".26" stop-color="#ffae6d"/><stop offset=".44" stop-color="#fa883f"/>
        <stop offset=".81" stop-color="#c65121"/><stop offset="1" stop-color="#973014"/>
      </linearGradient>
      <linearGradient :id="uid+'hole'" x1="0" x2="1" y1=".3" y2=".8">
        <stop stop-color="#5a1b10"/><stop offset="1" stop-color="#ba4e26"/>
      </linearGradient>
      <g :id="uid+'lip'">
        <path d="M0-14h14a6 14 0 0 1 0 28H0Z" :fill="paint('body')"/>
        <ellipse rx="7" ry="14" fill="#fa9558"/>
        <ellipse rx="5.6" ry="12.1" :fill="paint('hole')"/>
        <path d="M3-14C13-13 13 13 3 14" stroke="#803017" fill="none" stroke-width="1.6" opacity=".48"/>
        <path d="M5-14C15-13 15 13 5 14" stroke="#ffc794" fill="none" stroke-width="1" opacity=".6"/>
      </g>
      <g :id="uid+'tube'">
        <path d="M0-11H47a5.5 11 0 0 1 0 22H0Z" :fill="paint('body')"/>
        <use :href="'#'+uid+'lip'"/>
      </g>
    </defs>
    <ellipse cx="37" cy="60" rx="25" ry="3" fill="#1e2438" opacity=".07"/>
    <g v-if="variant === 'straight'" transform="translate(16 50) rotate(-30)">
      <use :href="'#'+uid+'tube'" :transform="id===8?'scale(1 1.22)': id===2?'translate(3 0) scale(.86 1)':''"/>
    </g>
    <g v-else-if="variant === 'bend'" transform="translate(16 46) rotate(-20)">
      <path :d="id===3?'M2 0H19Q27 0 32-6L46-18':'M2 0H19Q35 0 35-16V-29'" fill="none" stroke="#d95d29" stroke-width="22"/>
      <path :d="id===3?'M4-4H19Q25-4 30-10L43-21':'M4-4H19Q31-4 31-16V-29'" fill="none" stroke="#ff9e59" stroke-width="7"/>
      <use :href="'#'+uid+'lip'"/>
      <use :href="'#'+uid+'lip'" :transform="id===3?'translate(46 -18) rotate(135)':'translate(35 -29) rotate(90)'"/>
    </g>
    <g v-else-if="variant === 'tee'" transform="translate(16 53) rotate(-23)">
      <use :href="'#'+uid+'tube'"/><use :href="'#'+uid+'tube'" transform="translate(19 -29) rotate(65) scale(.60 .92)"/>
    </g>
    <g v-else-if="variant === 'socket' || variant === 'cap'" transform="translate(24 45) rotate(-28)">
      <use :href="'#'+uid+'tube'" :transform="variant==='socket'?'scale(.62 1.3)':'translate(5 0) scale(.43 1.5)'"/>
      <use :href="'#'+uid+'lip'" transform="scale(1 1.25)"/>
    </g>
    <g v-else transform="translate(16 49) rotate(-24)">
      <use :href="'#'+uid+'tube'"/><rect x="14" y="-19" width="32" height="32" rx="4" fill="#cf5322"/>
      <rect x="11" y="-23" width="38" height="10" rx="3" fill="#364152"/><rect x="21" y="-26" width="19" height="8" rx="2" fill="#ed722d"/>
    </g>
  </svg>
</template>

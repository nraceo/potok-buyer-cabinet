<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Clock3, Search, SearchX, X } from '@lucide/vue'
import { findRows, money, shipping, type Filter, type Scenario, type snapshot } from '../domain'
import PipeArt from './PipeArt.vue'

const props = defineProps<{ state: ReturnType<typeof snapshot>, scenario: Scenario }>()
const group = ref<Filter>('all')
const query = ref('')
const section = ref<HTMLElement>()
const results = computed(() => findRows(props.state.rows, group.value, query.value))
const other = computed(() => props.scenario === 'matching' ? 'В подборе' : 'Вне поставки')
const filters = computed<{ key: Filter, title: string, count: number }[]>(() => [
  { key: 'all', title: 'Все', count: props.state.rows.length },
  { key: 'matched', title: 'Подобраны', count: props.state.matched },
  { key: 'other', title: other.value, count: props.state.other },
])

// Keep dimensions such as “3000 мм” together on narrow screens.
function formatName(value: string | null) {
  return value?.replace(/(\d) (мм|м)(?=$|[, .])/g, '$1 $2')
}
function reset() {
  query.value = ''
  group.value = 'all'
}
async function showOther() {
  query.value = ''
  group.value = 'other'
  await nextTick()
  section.value?.focus({ preventScroll: true })
  section.value?.scrollIntoView({ block: 'start' })
}
defineExpose({ showOther })
</script>

<template>
  <section id="positions" ref="section" tabindex="-1" class="positions panel" aria-labelledby="items-title">
    <div class="tools">
      <h2 id="items-title">Состав заявки</h2>
      <div v-if="scenario !== 'received'" class="filters" role="group" aria-label="Показать позиции">
        <button v-for="f in filters" :key="f.key" :aria-pressed="group === f.key" @click="group = f.key">
          {{ f.title }} <span>{{ f.count }}</span>
        </button>
      </div>
      <label class="search">
        <Search :size="18" />
        <input v-model="query" placeholder="Найти товар" aria-label="Поиск по названию или артикулу" @keydown.esc="query = ''" />
        <button v-if="query" type="button" aria-label="Очистить поиск" @click="query = ''"><X :size="16" /></button>
      </label>
    </div>
    <div class="visually-hidden" role="status">Найдено позиций {{ results.length }}</div>
    <table v-if="results.length" aria-labelledby="items-title">
      <colgroup><col class="requested" /><col class="offered" /><col class="qty" /><col class="unit" /><col class="amount" /><col class="eta" /></colgroup>
      <thead>
        <tr><th scope="col">Ваша заявка</th><th scope="col">Предложение поставщика</th>
          <th scope="col" class="num">Кол-во</th><th scope="col" class="num">Цена за шт.</th>
          <th scope="col" class="num">Сумма</th><th scope="col" class="delivery">Отгрузка</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in results" :key="row.id" :class="['line', row.status]">
          <th scope="row" class="original">
            <div class="product">
              <PipeArt :id="row.id" />
              <div><small class="mobile-label">Ваша заявка</small>{{ formatName(row.clientName) }}</div>
            </div>
          </th>
          <td class="proposal">
            <template v-if="row.status === 'matched'">
              <small class="mobile-label">Предложение поставщика</small>
              <span>{{ formatName(row.supplierName) }}</span><small class="sku">Арт. {{ row.supplierSku }}</small>
            </template>
            <template v-else-if="row.status === 'pending'">
              <span class="waiting"><Clock3 :size="15" />Ожидает подбора</span>
              <small>Поставщик уточняет цену и срок</small>
            </template>
            <template v-else-if="row.status === 'queued'">Ожидает обработки</template>
            <template v-else>Вне этой поставки<small>Товар не подобран</small></template>
          </td>
          <td class="num quantity"><small class="mobile-label">Кол-во</small>{{ row.quantity }}&nbsp;{{ row.unit }}</td>
          <template v-if="row.unitPriceKopecks !== null && row.lineTotalKopecks !== null">
            <td class="num price"><small class="mobile-label">Цена за шт.</small>{{ money(row.unitPriceKopecks) }}</td>
            <td class="num sum"><small class="mobile-label">Сумма</small>{{ money(row.lineTotalKopecks) }}</td>
            <td class="delivery" :title="row.shippingEta || ''">
              <small class="mobile-label">Отгрузка</small>
              <template v-if="scenario === 'shipped'">Отгружено</template>
              <template v-else-if="row.shippingEta">{{ shipping(row.shippingEta) }}<small>после оплаты</small></template>
              <template v-else>Уточняется</template>
            </td>
          </template>
          <td v-else colspan="3" class="no-price">
            {{ row.status === 'queued' ? 'Цена и срок появятся после подбора' : 'Не входит в счёт и итог' }}
          </td>
        </tr>
      </tbody>
    </table>
    <div v-else class="empty">
      <SearchX :size="27" /><strong>Ничего не найдено</strong>
      <p>Проверьте название, артикул или выбранный фильтр.</p>
      <button class="text-btn" @click="reset">Сбросить фильтры</button>
    </div>
    <div v-if="state.matched" class="bottom">
      <span>Сумма счёта за {{ state.matched }} позиций</span><strong>{{ money(state.total) }}</strong>
    </div>
  </section>
</template>

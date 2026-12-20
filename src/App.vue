<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Building2, Check, ChevronDown, Copy, Download, Eye, FileText, Info, SlidersHorizontal, X } from '@lucide/vue'
import order from './data/order.json'
import { checkOrder, money, scenarios, snapshot, steps, type Scenario } from './domain'
import ShipmentArt from './components/ShipmentArt.vue'
import PositionList from './components/PositionList.vue'

checkOrder(order)
document.title = 'Заявка №' + order.number + ' · Поток'
const { payer, invoice } = order
const invoiceUrl = import.meta.env.BASE_URL + invoice.url.slice(1)
const scenario = ref<Scenario>('matching')
const state = computed(() => snapshot(order, scenario.value))
const pending = order.items.find(i => i.status === 'pending')!
const positions = ref<InstanceType<typeof PositionList>>()
const details = ref<HTMLDialogElement>()
const preview = ref<HTMLDialogElement>()
const approval = ref<HTMLDialogElement>()
const toast = ref('')
let timer: number
const detailsList = [
  ['Плательщик', payer.name], ['ИНН', payer.inn], ['КПП', payer.kpp],
  ['Адрес', payer.address], ['Электронная почта', payer.email],
]
const title = computed(() => ({
  received: 'Заявка принята',
  matching: `Подобрано ${state.value.matched} из ${order.totalCount} позиций`,
  review: 'Проверьте предложение',
  approved: 'Состав согласован',
  packing: 'Собираем заказ',
  shipped: 'Заказ отгружен',
})[scenario.value])
const description = computed(() => ({
  received: 'Получили список товаров. Дальше проверим наличие и цены у поставщиков. От вас пока ничего не требуется.',
  matching: '',
  review: 'Поставщик может отгрузить 9 позиций без тройника DN160/110. Сверьте товары и подтвердите состав.',
  approved: 'В заказе 9 позиций. После оплаты начнём сборку. Это учебный счёт, переводить деньги не нужно.',
  packing: 'Оплату получили. Готовим 9 позиций к отгрузке в указанные сроки. От вас ничего не требуется.',
  shipped: 'Все 9 согласованных позиций переданы в доставку. При получении сверьте их со счётом.',
})[scenario.value])

function isDone(index: number) {
  return index < state.value.step || scenario.value === 'shipped' ||
    (index === 2 && scenario.value === 'approved')
}

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.value = 'Скопировано'
  } catch {
    toast.value = 'Выделите текст и скопируйте вручную'
  }
  window.clearTimeout(timer)
  timer = window.setTimeout(() => { toast.value = '' }, 2200)
}

function openPositions() {
  positions.value?.showOther()
}

async function approve() {
  approval.value?.close()
  scenario.value = 'approved'
  await nextTick()
  document.getElementById('overview')?.focus()
}
</script>

<template>
  <a class="skip" href="#positions">К составу заявки</a>
  <header class="masthead">
    <div class="wrap bar">
      <div class="identity">
        <img src="/potok.svg" width="38" height="38" alt="" />
        <span class="brand">Поток</span>
        <span class="context">Кабинет покупателя</span>
      </div>
      <button class="company" type="button" aria-haspopup="dialog" @click="details?.showModal()">
        <span class="avatar"><Building2 :size="19" /></span>
        <span class="company-label"><strong>{{ payer.name }}</strong><span>Реквизиты</span></span>
        <ChevronDown :size="17" />
      </button>
    </div>
  </header>

  <main class="wrap">
    <div class="page-title">
      <div class="inline">
        <h1>Заявка №{{ order.number }}</h1>
        <button class="icon subtle" aria-label="Скопировать номер заявки" title="Скопировать номер" @click="copy(order.number)">
          <Copy :size="18" />
        </button>
      </div>
      <label class="picker">
        <SlidersHorizontal :size="16" /><span>Демо</span>
        <select v-model="scenario" aria-label="Демо-сценарий">
          <option v-for="(value, key) in scenarios" :key="key" :value="key">{{ value.name }}</option>
        </select>
        <ChevronDown :size="16" />
      </label>
    </div>

    <div id="overview" class="overview" tabindex="-1">
      <section class="summary panel" aria-label="Ход заявки">
        <ShipmentArt />
        <div class="summary-text" aria-live="polite">
          <div class="kicker">Статус заявки</div>
          <h2>{{ title }}</h2>
          <p v-if="scenario === 'matching'">
            Осталось подобрать
            <button type="button" class="text-btn" @click="openPositions">{{ pending.clientName[0].toLowerCase() + pending.clientName.slice(1) }}</button>.
            <br />От вас пока ничего не требуется.
          </p>
          <p v-else>{{ description }}</p>
          <button v-if="scenario === 'review'" class="action compact" @click="approval?.showModal()">Согласовать состав</button>
        </div>
        <ol class="timeline" aria-label="Этапы обработки">
          <li v-for="(step, index) in steps" :key="step"
              :class="{ done: isDone(index),
                        current: state.step === index }"
              :aria-current="state.step === index ? 'step' : undefined">
            <span class="marker"><Check v-if="isDone(index)" :size="14" :stroke-width="3" /></span>
            <span>{{ step }}</span>
          </li>
        </ol>
      </section>
      <section class="invoice panel" aria-label="Счёт и оплата">
        <div class="invoice-head">
          <span class="inline"><FileText :size="18" />{{ state.paymentState === 'none' ? 'Счёт' : 'Счёт №' + invoice.number }}</span>
          <span v-if="state.paymentState !== 'none'" class="label" :class="{ paid: state.paymentState === 'paid' }">
            {{ state.paymentState === 'paid' ? 'Оплачен' : 'Не оплачен' }}
          </span>
        </div>
        <template v-if="state.paymentState !== 'none'">
          <strong class="balance">{{ money(state.total) }}</strong>
          <p v-if="scenario === 'matching'">В счёте {{ state.matched }} позиций. Когда подберём последнюю, сумма может измениться.</p>
          <p v-else-if="state.paymentState === 'paid'">За {{ state.matched }} позиций. В PDF указан статус на момент выставления счёта.</p>
          <p v-else>За {{ state.matched }} позиций. Тройник DN160/110 в эту поставку не входит.</p>
          <div class="actions">
            <a class="action" :href="invoiceUrl" :download="invoice.filename">
              <Download :size="18" />Скачать счёт <span>PDF</span>
            </a>
            <button class="icon preview" aria-label="Посмотреть счёт" title="Посмотреть счёт" @click="preview?.showModal()"><Eye :size="20" /></button>
          </div>
        </template>
        <template v-else>
          <strong class="no-invoice">Ещё не выставлен</strong>
          <p>Покажем сумму и добавим PDF, когда поставщик подтвердит цены. Оплата пока не требуется.</p>
        </template>
      </section>
    </div>

    <PositionList ref="positions" :key="scenario" :state="state" :scenario="scenario" />
    <footer><span><Info :size="16" />Учебные данные. Счёт не предназначен для оплаты.</span>
      <button class="text-btn" @click="details?.showModal()">Реквизиты плательщика</button>
    </footer>
  </main>

  <dialog ref="details" aria-labelledby="payer-title" @click.self="details?.close()">
    <div class="modal">
      <div class="modal-heading">
        <h2 id="payer-title">Реквизиты плательщика</h2>
        <button class="icon" aria-label="Закрыть" @click="details?.close()"><X :size="21"/></button>
      </div>
      <dl>
        <div v-for="[key, value] of detailsList" :key="key">
          <dt>{{ key }}</dt><dd>{{ value }}</dd>
          <button class="icon subtle" :aria-label="'Скопировать поле «' + key + '»'" @click="copy(value)"><Copy :size="16" /></button>
        </div>
      </dl>
      <p class="notice" role="status">{{ toast || payer.note }}</p>
    </div>
  </dialog>
  <dialog ref="preview" class="pdf" aria-labelledby="pdf-title" @click.self="preview?.close()">
    <div class="modal">
      <div class="modal-heading">
        <h2 id="pdf-title">Счёт №{{ invoice.number }}</h2>
        <button class="icon" aria-label="Закрыть" @click="preview?.close()"><X :size="21"/></button>
      </div>
      <div class="sheet"><img :src="'./materials/invoice-preview.png'" loading="lazy"
        :alt="'Учебный счёт на ' + money(state.total) + '. Состав приведён в таблице заявки.'" /></div>
      <div class="actions">
        <a class="action" :href="invoiceUrl" :download="invoice.filename"><Download :size="18" />Скачать счёт <span>PDF</span></a>
        <a class="secondary" :href="invoiceUrl" target="_blank" rel="noopener">Открыть PDF</a>
      </div>
    </div>
  </dialog>
  <dialog ref="approval" aria-labelledby="review-title" @click.self="approval?.close()">
    <div class="modal">
      <div class="modal-heading">
        <h2 id="review-title">Согласовать {{ state.matched }} позиций?</h2>
        <button class="icon" aria-label="Закрыть" @click="approval?.close()"><X :size="21"/></button>
      </div>
      <p>Сумма по счёту {{ money(state.total) }}. В поставку не войдёт «{{ pending.clientName }}» ({{ pending.quantity }} {{ pending.unit }}).</p>
      <p class="notice">Это демо. Подтверждение останется в этой вкладке.</p>
      <div class="actions">
        <button class="action" @click="approve">Подтвердить</button>
        <button class="secondary" autofocus @click="approval?.close()">Вернуться</button>
      </div>
    </div>
  </dialog>
  <div class="toast" role="status"><span v-if="toast">{{ toast }}</span></div>
</template>

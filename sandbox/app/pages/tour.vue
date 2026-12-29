<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';

import type { BaseSpotlightMode } from '../../../app/components/base/base-spotlight';
import type { BaseTourCardProps } from '../../../app/components/base/base-tour-card';
import { useTheme } from '../../../app/composables/useTheme';
import { THEME_PREFERENCES } from '../../../app/utils/theme';

const { preference } = useTheme();
const route = useRoute();

const TEXT = {
  en: {
    step: (n: number, total: number) => `Step ${n} of ${total}`,
    read: (n: number, total: number, title: string) => `Tutorial, step ${n} of ${total}: ${title}`,
    next: 'Next',
    back: 'Back',
    skip: 'Skip tutorial',
    hide: 'Hide',
    finish: 'Finish',
    waiting: 'Do this to continue',
    done: 'Done',
    reason: 'This step needs Bridge.',
    external: (n: number, total: number) => `The controller is in its tutorial · step ${n} of ${total}`,
    hints: ['Hints off', 'I will not suggest tours again', 'Not now and not for later tours.', 'OK', 'Undo'],
  },
  pl: {
    step: (n: number, total: number) => `Krok ${n} z ${total}`,
    read: (n: number, total: number, title: string) => `Samouczek, krok ${n} z ${total}: ${title}`,
    next: 'Dalej',
    back: 'Wstecz',
    skip: 'Pomiń samouczek',
    hide: 'Ukryj',
    finish: 'Zakończ',
    waiting: 'Zrób to, żeby przejść dalej',
    done: 'Gotowe',
    reason: 'Ten krok wymaga Bridge.',
    external: (n: number, total: number) => `Kontroler w samouczku · krok ${n} z ${total}`,
    hints: [
      'Podpowiedzi wyłączone',
      'Nie będę już podpowiadać',
      'Ani teraz, ani przy kolejnych trasach.',
      'OK',
      'Cofnij',
    ],
  },
};
const lang = computed(() => (route.query.lang === 'en' ? 'en' : 'pl'));
const text = computed(() => TEXT[lang.value]);

type DemoStep = {
  id: string;
  anchor?: string;
  title: string;
  body: string;
  waits?: boolean;
  available?: boolean;
  dialog?: boolean;
};

const steps: DemoStep[] = [
  { id: 'intro', title: 'Podstawy edytora', body: 'Krótka trasa: scena, element, podgląd, Program.' },
  {
    id: 'left',
    anchor: 'left',
    title: 'Sceny',
    body: 'Scena to jeden gotowy obraz transmisji, na przykład kamera z podpisem albo ekran z grą. W czasie transmisji przełączasz się między scenami.',
  },
  { id: 'add', anchor: 'add', title: 'Dodaj scenę', body: 'Kliknij +, żeby dodać scenę.', waits: true },
  { id: 'field', anchor: 'field', title: 'Nazwa', body: 'Wpisz coś w tym polu.', waits: true },
  { id: 'preview', anchor: 'preview', title: 'Podgląd', body: 'Tak wygląda edytowana scena.' },
  { id: 'mixer', anchor: 'mixer', title: 'Mikser', body: 'Każdy kanał ma miernik i poziom w dB.' },
  { id: 'right', anchor: 'right', title: 'Właściwości', body: 'Tu są ustawienia zaznaczonego elementu.' },
  { id: 'program', anchor: 'add', title: 'Na program', body: 'Kliknij „PGM”.', available: false },
  { id: 'menu', anchor: 'menu', title: 'Projekt', body: 'Pod nazwą projektu jest menu.' },
  { id: 'dialog', anchor: 'dialog', title: 'Dokąd nadajesz', body: 'Cel jest w modalnym oknie.', dialog: true },
  { id: 'dialog-field', anchor: 'dialog-field', title: 'Adres', body: 'Wpisz adres.', dialog: true, waits: true },
  { id: 'help', anchor: 'help', title: 'To już podstawy', body: 'Kolejne trasy są tutaj.' },
];

type Demo = 'tour' | 'external' | 'show' | 'show-frame' | 'external-off' | 'unavailable' | 'message' | 'none';

const demo = ref<Demo>((route.query.demo as Demo | undefined) ?? 'none');
const n = ref(Number(route.query.step ?? 1));
const done = ref(route.query.done === '1');
const step = computed(() => steps[n.value - 1]);
const last = computed(() => n.value === steps.length);

const target = shallowRef<Element | null>(null);
const added = ref(0);
const name = ref('');
const address = ref('');
const shifted = ref(false);
const optionsOpen = ref(false);
const log = ref<string[]>([]);

/** Another device leads the tour, and the app stays usable. */
const showing = computed(() => demo.value === 'show' || demo.value === 'show-frame');
const mode = computed<BaseSpotlightMode>(() => {
  if (demo.value === 'external-off') {
    return 'off';
  }
  if (showing.value) {
    return 'show';
  }
  // Also after the action: who still types in the target must not lose the focus.
  return demo.value === 'tour' && step.value?.waits ? 'interact' : 'block';
});

const card = computed<BaseTourCardProps>(() => {
  const total = steps.length;
  const base = { stepId: step.value?.id, progress: { n: n.value, total }, title: step.value?.title };
  if (demo.value === 'external' || demo.value === 'external-off' || showing.value) {
    const off = demo.value === 'external-off';
    return {
      ...base,
      external: true,
      label: text.value.external(n.value, total),
      title: off ? undefined : base.title,
      body: off ? undefined : step.value?.body,
      dismissLabel: showing.value ? text.value.hide : undefined,
    };
  }
  const unavailable = demo.value === 'unavailable';
  return {
    ...base,
    body: step.value?.body,
    label: text.value.step(n.value, total),
    announcement: text.value.read(n.value, total, step.value?.title ?? ''),
    steps: steps.map(({ id, title, available }) => ({ id, title, available, reason: text.value.reason })),
    state: unavailable ? 'unavailable' : step.value?.waits ? (done.value ? 'done' : 'waiting') : 'info',
    statusText: unavailable ? text.value.reason : done.value ? text.value.done : text.value.waiting,
    primaryLabel: last.value ? text.value.finish : text.value.next,
    secondaryLabel: text.value.back,
    secondaryDisabled: n.value === 1,
    dismissLabel: last.value ? undefined : text.value.skip,
    topInset: 49,
  };
});

/** The anchor of a step may appear together with it, for example in a dialog. */
function findTarget() {
  const anchor = demo.value === 'none' ? undefined : step.value?.anchor;
  target.value = anchor ? document.querySelector(`[data-anchor="${anchor}"]`) : null;
}

watch(
  [step, demo],
  () => {
    optionsOpen.value = demo.value !== 'none' && Boolean(step.value?.dialog);
    findTarget();
  },
  { immediate: import.meta.client, flush: 'post' },
);

onMounted(() => {
  const page = new MutationObserver(findTarget);
  page.observe(document.body, { childList: true, subtree: true });
  onBeforeUnmount(() => page.disconnect());
});

watch([added, name, address], () => {
  done.value = true;
});

function note(event: string) {
  log.value = [event, ...log.value].slice(0, 6);
}

function go(by: number) {
  const next = n.value + by;
  done.value = false;
  if (next > steps.length) {
    close('finish');
  } else if (next >= 1) {
    n.value = steps[next - 1]?.available === false ? next + by : next;
  }
}

function close(reason: string) {
  note(reason);
  demo.value = 'none';
}

function start(which: Demo, at = 1) {
  n.value = at;
  done.value = false;
  demo.value = which;
}

const buttonClass =
  'border border-line px-x-sm py-tiny text-body-sm hover:border-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
</script>

<template>
  <div class="flex h-[100dvh] flex-col bg-surface font-sans text-on-surface">
    <header class="flex h-bar shrink-0 items-center justify-between border-b border-line px-md">
      <button
        type="button"
        data-anchor="menu"
        :class="buttonClass"
      >
        Projekt
      </button>
      <div class="flex gap-xx-lg">
        <BaseTextButton
          v-for="option in THEME_PREFERENCES"
          :key="option"
          :text="option"
          :active="preference === option"
          @click="preference = option"
        />
      </div>
      <button
        type="button"
        data-anchor="help"
        :class="buttonClass"
      >
        Pomoc
      </button>
    </header>

    <div class="flex min-h-0 flex-1">
      <aside
        data-anchor="left"
        class="flex w-1/6 shrink-0 flex-col gap-md overflow-y-auto border-r border-line p-md"
      >
        <div
          v-if="shifted"
          class="h-key shrink-0 border border-line"
        />
        <div class="flex items-center justify-between">
          <span class="font-mono text-label uppercase text-on-surface-dim">Sceny ({{ added }})</span>
          <button
            type="button"
            data-anchor="add"
            aria-label="Dodaj scenę"
            class="size-row text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            @click="added += 1"
          >
            +
          </button>
        </div>
        <input
          v-model="name"
          data-anchor="field"
          aria-label="Nazwa"
          class="w-full border border-line bg-surface px-xxx-sm py-tiny text-body-sm"
        />
        <p
          v-for="row in 40"
          :key="row"
          class="text-body-sm"
        >
          Element {{ row }}
        </p>
      </aside>

      <main class="flex min-w-0 flex-1 flex-col gap-md p-md">
        <div class="flex flex-wrap gap-xxx-sm">
          <button
            v-for="which in [
              'tour',
              'unavailable',
              'external',
              'external-off',
              'show',
              'show-frame',
              'message',
            ] as const"
            :key="which"
            type="button"
            :class="buttonClass"
            :data-start="which"
            @click="start(which, which === 'tour' || which === 'message' ? 1 : 2)"
          >
            {{ which }}
          </button>
          <button
            type="button"
            :class="buttonClass"
            data-shift
            @click="shifted = !shifted"
          >
            shift the target
          </button>
        </div>
        <BaseTourCard
          v-if="demo === 'message'"
          :label="text.hints[0] ?? ''"
          :title="text.hints[1]"
          :body="text.hints[2]"
          :primary-label="text.hints[3]"
          :secondary-label="text.hints[4]"
          @primary="close('primary')"
          @secondary="close('secondary')"
          @dismiss="close('dismiss')"
        />
        <div
          data-anchor="preview"
          class="min-h-0 flex-1 border border-line"
        />
        <div
          data-anchor="mixer"
          class="h-key w-2/3 shrink-0 border border-line p-md font-mono text-label uppercase"
        >
          Mikser
        </div>
        <output
          data-log
          class="h-md shrink-0 text-body-x-sm text-on-surface-dim"
        >
          {{ log.join(' · ') }}
        </output>
      </main>

      <aside
        data-anchor="right"
        class="w-1/3 shrink-0 border-l border-line p-md text-title font-light"
      >
        Właściwości
      </aside>
    </div>

    <DialogRoot v-model:open="optionsOpen">
      <DialogPortal>
        <DialogOverlay class="fixed inset-0 z-50" />
        <DialogContent
          data-options
          class="fixed left-1/2 top-1/2 z-50 flex w-1/2 -translate-x-1/2 -translate-y-1/2 flex-col gap-md border border-line bg-surface-container p-xxxx-lg text-on-surface"
        >
          <DialogTitle class="text-title font-light">Opcje</DialogTitle>
          <DialogDescription class="text-body-sm">Modal dialog of reka-ui under the spotlight.</DialogDescription>
          <section
            data-anchor="dialog"
            class="flex flex-col gap-md border border-line p-md"
          >
            <input
              v-model="address"
              data-anchor="dialog-field"
              aria-label="Adres"
              class="border border-line bg-surface px-xxx-sm py-tiny text-body-sm"
            />
          </section>
          <button
            type="button"
            :class="buttonClass"
          >
            Inny przycisk
          </button>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>

    <BaseSpotlight
      v-if="demo !== 'none' && demo !== 'message'"
      :target="target"
      :mode="mode"
      :dim="demo !== 'show-frame'"
    >
      <BaseTourCard
        v-bind="card"
        @primary="go(1)"
        @secondary="go(-1)"
        @dismiss="close('dismiss')"
      />
    </BaseSpotlight>
  </div>
</template>

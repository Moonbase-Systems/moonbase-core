<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import type { BaseStatusBadgeState } from '../../../app/components/base/base-status-badge';
import { useTheme } from '../../../app/composables/useTheme';
import { THEME_PREFERENCES } from '../../../app/utils/theme';

const { preference } = useTheme();

const STATES: [BaseStatusBadgeState, string][] = [
  ['idle', 'gotowe'],
  ['live', 'na żywo'],
  ['paused', 'wstrzymane'],
  ['warning', 'mało miejsca'],
  ['error', 'błąd źródła'],
  ['offline', 'kontroler'],
  ['ok', 'włączone'],
  ['info', 'łączenie'],
];
const TRANSPORT = {
  group: 'Transmisja',
  status: 'na żywo',
  stream: 'Transmituj',
  record: 'Nagrywaj',
  pause: 'Wstrzymaj',
  resume: 'Wznów',
  stop: 'Zakończ',
};
const LONG = 'Program: rozmowa z gośćmi w dużym studiu, kamera 2';
const SHORT = 'Program: intro';

const long = ref(true);
const pressed = ref(0);

const labelClass = 'font-mono text-label uppercase text-on-surface-dim';
const buttonClass =
  'inline-flex h-control items-center border border-on-surface-dim px-x-sm font-sans text-body-sm transition-colors duration-short hover:border-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface';
</script>

<template>
  <div class="min-h-[100dvh] bg-surface p-xxx-huge font-sans text-on-surface">
    <div class="mx-auto flex max-w-5xl flex-col gap-xxxx-lg">
      <div class="flex gap-xx-lg">
        <BaseTextButton
          v-for="option in THEME_PREFERENCES"
          :key="option"
          :text="option"
          :active="preference === option"
          @click="preference = option"
        />
      </div>

      <section
        data-part="fits"
        class="flex flex-col gap-md border border-line p-md"
      >
        <div class="flex flex-wrap items-center gap-md">
          <BaseStatusBadge
            v-for="[state, label] in STATES"
            :key="state"
            :state="state"
            :label="label"
          />
        </div>
        <div class="flex items-center justify-between gap-sm">
          <span :class="labelClass">reżyser</span>
          <BaseStatusBadge
            state="live"
            label="żółć ąęśćń gq"
            live
          />
        </div>
        <div class="flex items-start gap-x-sm">
          <BaseStatusBadge
            state="warning"
            label="wymaga przebudowy"
            class="pt-x-tiny"
          />
          <p class="max-w-[46rem] text-body-sm text-on-surface-dim">
            Zmiana zacznie działać po ponownym zbudowaniu sceny, a do tego czasu widać poprzednią wersję ustawień.
          </p>
        </div>
        <div class="flex w-[26rem] items-center gap-x-sm">
          <span class="truncate text-body-sm">Rozmowa z gośćmi w dużym studiu</span>
          <BaseStatusBadge
            state="ok"
            label="włączone"
          />
        </div>
        <p class="text-body-sm">
          Stan w tekście:
          <BaseStatusBadge
            state="info"
            label="łączenie"
          />
        </p>
        <BaseTransportControl
          state="live"
          time="00:12:47"
          :labels="TRANSPORT"
        />
      </section>

      <section class="flex flex-wrap items-start gap-xxx-huge">
        <div
          data-part="column"
          class="flex w-[24rem] flex-col gap-x-sm border border-line p-md"
        >
          <span :class="labelClass">podgląd</span>
          <BaseStatusBadge
            data-part="badge"
            state="live"
            :label="long ? LONG : SHORT"
            live
          />
          <BaseStatusBadge
            data-part="short"
            state="idle"
            :label="SHORT"
          />
        </div>
        <div
          data-part="panel"
          class="flex w-[24rem] flex-col gap-x-sm border border-line bg-surface-container p-md"
        >
          <span :class="labelClass">źródło</span>
          <BaseStatusBadge
            data-part="badge-panel"
            state="live"
            :label="LONG"
          />
          <button
            type="button"
            data-part="control"
            class="flex min-w-0 border border-on-surface-dim p-xxx-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            @click="pressed += 1"
          >
            <BaseStatusBadge
              state="warning"
              :label="LONG"
            />
          </button>
        </div>
        <div class="flex w-[24rem] items-center gap-x-sm border border-line p-md">
          <span :class="labelClass">scena</span>
          <BaseStatusBadge
            data-part="row"
            state="live"
            :label="LONG"
            class="min-w-0"
          />
        </div>
      </section>

      <section class="flex items-center gap-md px-xxx-huge">
        <BaseTooltip text="Otwiera ustawienia transmisji">
          <button
            type="button"
            data-part="button"
            :class="buttonClass"
            @click="pressed += 1"
          >
            Ustawienia
          </button>
        </BaseTooltip>
        <BaseTooltip
          text="Tej podpowiedzi nie widać"
          disabled
        >
          <button
            type="button"
            data-part="disabled"
            :class="buttonClass"
          >
            Bez podpowiedzi
          </button>
        </BaseTooltip>
        <button
          type="button"
          data-part="toggle"
          :class="buttonClass"
          @click="long = !long"
        >
          Zmień napis
        </button>
        <output
          data-part="pressed"
          class="tabular-nums text-on-surface-dim"
          >{{ pressed }}</output
        >
      </section>
    </div>
  </div>
</template>

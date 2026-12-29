export type BaseTooltipSide = 'top' | 'right' | 'bottom' | 'left';
export type BaseTooltipAlign = 'start' | 'center' | 'end';

export interface BaseTooltipProps {
  text: string;
  disabled?: boolean;
  /**
   * Shows the text only while the trigger cuts it. The trigger is then an element with one line of the same text and
   * the class `truncate`. While it is cut, Tab stops at it, unless it stands in a control, for example a button: then
   * the tooltip opens with the focus of that control.
   */
  onlyWhenCut?: boolean;
  /** The preferred side. Without room there, the tooltip goes to the other side. */
  side?: BaseTooltipSide;
  align?: BaseTooltipAlign;
}

export { default as BaseTooltip } from './BaseTooltip.vue';

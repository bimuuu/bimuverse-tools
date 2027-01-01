import type { ReactElement } from 'react';
import { expect, test, vi } from 'vitest';
import { FormChoices, SetButtons } from '../src/components/builds/SetChoices';
import { en } from '../src/i18n/en';
import { toKeptSet, type Evaluated } from '../src/utils/evaluateMember';
import { findPlan, getPlanLink } from '../src/utils/plans';
import type { BuildsSelection } from '../src/utils/team';
import type { BuildOption } from '../src/utils/teamAdvisor';

/** With an opponent the best set comes first, whatever its number. */
const options = [2, 0, 1].map((index) => ({ index, build: {}, matchups: [], wins: 0 })) as unknown as BuildOption[];
const withSet = (set?: number): BuildsSelection => ({ team: [{ dexId: 26, set }, { dexId: 6 }], slot: 0, planId: 'a' });

test('pressing the chosen set again does nothing, another one is chosen', () => {
  const onChange = vi.fn();
  const buttons = (SetButtons({ options, current: options[0], onChange, spawns: [], t: en }) as ReactElement<{ children: ReactElement<{ onClick: () => void }>[] }>).props.children;
  buttons[0].props.onClick();
  expect(onChange).not.toHaveBeenCalled();
  buttons[1].props.onClick();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(options[1]);
});

test('pressing the shown form again does not drop the chosen set', () => {
  const onChange = vi.fn();
  const forms = [{ types: [] }, { label: 'Alola', types: [] }];
  const evaluated = { pokemon: { dexId: 26 }, details: { forms }, variant: forms[0] } as unknown as Evaluated;
  const picker = FormChoices({ evaluated, onChange, t: en }) as ReactElement<{ onChange: (id: string) => void }>;
  picker.props.onChange('');
  expect(onChange).not.toHaveBeenCalled();
  picker.props.onChange('Alola');
  expect(onChange).toHaveBeenCalledExactlyOnceWith('Alola');
});

test('a plan asks to be saved only while another set is chosen', () => {
  const plans = [{ id: 'a', link: getPlanLink(withSet()) }];
  expect(findPlan(plans, withSet(toKeptSet(options, 0))).saved).toBe(false);
  expect(findPlan(plans, withSet(toKeptSet(options, 2))).saved).toBe(true);
});

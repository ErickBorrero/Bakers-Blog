import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  slugify, parseMinutes, formatMinutes, toIsoDuration,
  parseIngredient, formatAmount, scaleIngredient,
} from '../src/lib/recipe-utils.ts';

test('slugify', () => {
  assert.equal(slugify('Cinnamon Rolls'), 'cinnamon-rolls');
  assert.equal(slugify("Nuraika's Crème Brûlée & Berries!"), 'nuraikas-creme-brulee-and-berries');
});

test('parseMinutes', () => {
  assert.equal(parseMinutes('20 Minutes'), 20);
  assert.equal(parseMinutes('1 Hour 30 Minutes'), 90);
  assert.equal(parseMinutes('1.5 hrs'), 90);
  assert.equal(parseMinutes('1h30m'), 90);
  assert.equal(parseMinutes('90'), 90);
  assert.equal(parseMinutes(45), 45);
  assert.equal(parseMinutes('overnight'), undefined);
  assert.equal(parseMinutes(''), undefined);
  assert.equal(parseMinutes(undefined), undefined);
});

test('formatMinutes / toIsoDuration', () => {
  assert.equal(formatMinutes(90), '1 hr 30 min');
  assert.equal(formatMinutes(60), '1 hr');
  assert.equal(formatMinutes(5), '5 min');
  assert.equal(formatMinutes(0), '0 min');
  assert.equal(formatMinutes(1500), '1 day 1 hr');
  assert.equal(toIsoDuration(90), 'PT1H30M');
  assert.equal(toIsoDuration(60), 'PT1H');
  assert.equal(toIsoDuration(20), 'PT20M');
  assert.equal(toIsoDuration(0), 'PT0M');
});

test('parseIngredient', () => {
  assert.deepEqual(parseIngredient('For the filling:'), { kind: 'section', text: 'For the filling' });
  assert.deepEqual(parseIngredient('## Glaze'), { kind: 'section', text: 'Glaze' });
  const a = parseIngredient('1/4 cup warm water');
  assert.equal(a.kind === 'item' && a.amount?.value, 0.25);
  assert.equal(a.kind === 'item' && a.rest, 'cup warm water');
  const b = parseIngredient('2 1/2 cups flour');
  assert.equal(b.kind === 'item' && b.amount?.value, 2.5);
  const c = parseIngredient('1½ tsp salt');
  assert.equal(c.kind === 'item' && c.amount?.value, 1.5);
  const d = parseIngredient('2-3 tbsp milk');
  assert.equal(d.kind === 'item' && d.amount?.max, 3);
  const e = parseIngredient('Pinch of salt');
  assert.equal(e.kind === 'item' && e.amount, undefined);
  const f = parseIngredient('2 eggs room temperature');
  assert.equal(f.kind === 'item' && f.amount?.value, 2);
  const g = parseIngredient('9x13 pan, greased');
  assert.equal(g.kind === 'item' && g.amount, undefined, 'dimensions are not amounts');
});

test('formatAmount / scaleIngredient', () => {
  assert.equal(formatAmount(1.5), '1 ½');
  assert.equal(formatAmount(1 / 3), '⅓');
  assert.equal(formatAmount(2), '2');
  assert.equal(formatAmount(0.999), '1');
  assert.equal(formatAmount(2.4), '2.4');
  assert.equal(scaleIngredient(parseIngredient('1/4 cup warm water'), 2), '½ cup warm water');
  assert.equal(scaleIngredient(parseIngredient('3 eggs'), 0.5), '1 ½ eggs');
  assert.equal(scaleIngredient(parseIngredient('2-3 tbsp milk'), 2), '4–6 tbsp milk');
  assert.equal(scaleIngredient(parseIngredient('Pinch of salt'), 2), 'Pinch of salt');
  assert.equal(scaleIngredient(parseIngredient('1 cup sugar'), 1), '1 cup sugar');
});

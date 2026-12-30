import { test } from 'node:test';
import assert from 'node:assert/strict';
import { match } from '../src/matcher.js';

test('matches whole words exactly', () => {
  const { result, first } = match('My friend has a deep cut');
  assert.deepEqual([result, first.name, first.score], ['understood', 'Bleeding', 1]);
});
test('does not find "cut" inside "acute"', () => assert.equal(match('This is an acute angle').result, 'none'));
test('understands misheard words', () => {
  assert.equal(match('She bernt her hand').first.name, 'Burn');
  assert.equal(match('He fraktured his wrist').first.name, 'Fracture');
});
test('asks when two emergencies are equally likely', () => assert.equal(match('He fainted and has a cut').result, 'unsure'));
test('handles empty input', () => assert.equal(match('').result, 'none'));

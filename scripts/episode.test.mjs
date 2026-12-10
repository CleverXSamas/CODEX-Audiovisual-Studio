import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {intensityFor, summarizeRoll} from '../src/rules.mjs';

const rules = JSON.parse(readFileSync(new URL('../data/playtest-031.json', import.meta.url)));
const episode = JSON.parse(readFileSync(new URL('../data/ep01.json', import.meta.url)));

test('reproduz o exemplo de Iara na página 4 do PDF', () => {
  const {high, low, total, margin, intensity} = summarizeRoll(rules.example, rules.intensities);
  assert.deepEqual([high, low, total, margin, intensity.name], [5, 3, 8, 1, 'Ordinário']);
  for (const {value,sides} of rules.example.dice) assert.ok(value >= 1 && value <= sides);
});

test('preserva as fronteiras da página 5, inclusive Ordinário com margem negativa', () => {
  for (const [margin, label] of [
    [-10,'Ruinoso'], [-5,'Ruinoso'], [-4,'Malogrado'], [-2,'Malogrado'],
    [-1,'Ordinário'], [0,'Ordinário'], [1,'Ordinário'], [2,'Notável'],
    [4,'Notável'], [5,'Absoluto'], [10,'Absoluto']
  ]) assert.equal(intensityFor(margin, rules.intensities)?.name, label);
});

test('legendas cabem na cena sem sobreposição e com até duas linhas', () => {
  for (const scene of episode.scenes) {
    let previousEnd = 0;
    for (const [start, end, text] of scene.cues) {
      assert.ok(start >= previousEnd && end > start && end <= scene.seconds, scene.id);
      const lines = text.split('\n');
      assert.ok(lines.length <= 2 && lines.every((line) => line.length <= 62), scene.id);
      previousEnd = end;
    }
  }
});

test('exercício difere de Iara apenas pelo total e dá Ordinário com margem −1', () => {
  const {total, threshold} = episode.practice;
  assert.equal(threshold, rules.example.threshold);
  assert.notEqual(total, summarizeRoll(rules.example, rules.intensities).total);
  assert.equal(total - threshold, -1);
  assert.equal(intensityFor(total - threshold, rules.intensities)?.name, 'Ordinário');
  const exercise = episode.scenes.find(({id}) => id === 'practice');
  assert.ok(exercise.cues[1][0] - exercise.cues[0][1] >= 2);
});

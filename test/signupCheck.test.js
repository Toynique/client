import test from 'node:test';
import assert from 'node:assert/strict';
import { emailProblem, phoneProblem } from '../src/utils/signupCheck.js';

test('sign up refuses mistyped emails and mobile numbers', () => {
  for (const ok of ['a.b@gmail.com', ' x+y@shop.co.in ']) assert.equal(emailProblem(ok), '');
  for (const bad of ['naveen,hastir@gmail.com', 'a@gmail', 'a..b@gmail.com', 'a b@gmail.com', '']) assert.notEqual(emailProblem(bad), '');
  for (const ok of ['9711192177', '+91 97111 92177']) assert.equal(phoneProblem(ok), '');
  for (const bad of ['12345', '1111111111', 'abcdefghij']) assert.notEqual(phoneProblem(bad), '');
});

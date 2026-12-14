import reducer from './alert';
import { SET_ALERT, REMOVE_ALERT } from '../actions/types';

test('adds and removes only the requested alert', () => {
  const a = { id: 'a', msg: 'first' };
  const b = { id: 'b', msg: 'second' };
  const state = reducer(reducer(undefined, { type: SET_ALERT, payload: a }), { type: SET_ALERT, payload: b });
  expect(state).toEqual([a, b]);
  expect(reducer(state, { type: REMOVE_ALERT, payload: 'a' })).toEqual([b]);
});

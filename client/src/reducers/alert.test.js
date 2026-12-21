import reducer from './alert';
import { SET_ALERT, REMOVE_ALERT } from '../actions/types';

it('adds and removes only the requested alert', () => {
  const first = { id: 'a', msg: 'first', alertType: 'success' };
  const second = { id: 'b', msg: 'second', alertType: 'danger' };
  const state = reducer(reducer([], { type: SET_ALERT, payload: first }), { type: SET_ALERT, payload: second });
  expect(state).toEqual([first, second]);
  expect(reducer(state, { type: REMOVE_ALERT, payload: 'a' })).toEqual([second]);
});

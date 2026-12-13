import moveClient from './moveClient';

const card = id => ({ id, name: 'Request ' + id, status: 'backlog' });
const initial = () => ({ backlog: ['1','2','3'].map(card), inProgress: [], complete: [] });
const ids = cards => cards.map(c => c.id);

test('moves to an empty lane and changes status without mutating input', () => {
  const state = initial();
  const result = moveClient(state, '2', 'backlog', 'inProgress', null);
  expect(ids(result.backlog)).toEqual(['1','3']);
  expect(result.inProgress).toEqual([{...card('2'), status:'in-progress'}]);
  expect(state).toEqual(initial());
});
test('reorders upward and downward within a lane', () => {
  const state = moveClient(initial(), '3', 'backlog', 'backlog', '1');
  expect(ids(state.backlog)).toEqual(['3','1','2']);
  expect(ids(moveClient(state,'3','backlog','backlog',null).backlog)).toEqual(['1','2','3']);
});
test('inserts before an existing destination card', () => {
  const state = moveClient(initial(),'1','backlog','complete',null);
  const result = moveClient(state,'2','backlog','complete','1');
  expect(ids(result.complete)).toEqual(['2','1']);
  expect(result.complete.every(c => c.status === 'complete')).toBe(true);
});
test('returns completed cards to backlog and retains all ids', () => {
  const state = moveClient(initial(),'1','backlog','complete',null);
  const result = moveClient(state,'1','complete','backlog',null);
  expect(ids(result.backlog)).toEqual(['2','3','1']);
  expect(result.backlog[2].status).toBe('backlog');
  expect(result.complete).toEqual([]);
});
test('ignores an unknown card', () => {
  const state = initial();
  expect(moveClient(state,'missing','backlog','complete',null)).toBe(state);
});

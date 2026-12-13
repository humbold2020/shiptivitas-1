export default function moveClient(lanes, id, from, to, beforeId) {
  const client = lanes[from].find(item => item.id === id);
  if (!client) return lanes;
  const source = lanes[from].filter(item => item.id !== id);
  const destination = from === to ? source : lanes[to].slice();
  const index = destination.findIndex(item => item.id === beforeId);
  destination.splice(index < 0 ? destination.length : index, 0, {
    ...client, status: to === 'inProgress' ? 'in-progress' : to
  });
  return { ...lanes, [from]: source, [to]: destination };
}

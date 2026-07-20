export const ORDER_ACTIONS = {
  Sent: { action: 'accept', label: 'Accept order' },
  Accepted: { action: 'start_preparing', label: 'Start preparing' },
  Preparing: { action: 'mark_ready', label: 'Mark ready' },
};

export const DISPATCH_ACTIONS = {
  Generated: { action: 'mark_ready', label: 'Mark ready' },
  Ready: { action: 'mark_dispatched', label: 'Mark dispatched' },
};

export const tomorrow = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
};

export const nameOf = (rows = [], id, fallback = '—') =>
  rows.find((row) => String(row.id) === String(id))?.name || fallback;

export const resolveKitchenSelection = (savedId, kitchens = []) =>
  kitchens.some((kitchen) => kitchen.id === savedId) ? savedId : kitchens[0]?.id || '';

export const buildChefSheet = (orders = [], date) => {
  const totals = new Map();
  const destinations = [];
  for (const order of orders.filter((row) => row.date === date)) {
    const key = `${order.scheduleId}:${order.categoryId}`;
    const current = totals.get(key) || { scheduleId: order.scheduleId, categoryId: order.categoryId, count: 0 };
    current.count += Number(order.quantity || 0);
    totals.set(key, current);
    for (const line of order.lines || []) destinations.push({ orderId: order.id, scheduleId: order.scheduleId, categoryId: order.categoryId, destinationType: line.destinationType, destinationId: line.destinationId, count: Number(line.quantity || line.final || 0) });
  }
  return { totals: [...totals.values()], destinations };
};

export const dispatchedForLine = (dispatches = [], orderId, lineId, ignoreId = '') =>
  dispatches
    .filter((row) => row.orderId === orderId && row.lineId === lineId && row.id !== ignoreId)
    .reduce((sum, row) => sum + Number(row.dispatchedQuantity ?? row.delivered ?? 0), 0);

export const outstandingForLine = (line, dispatches = [], orderId, ignoreId = '') =>
  Math.max(0, Number(line?.quantity || line?.final || 0) - dispatchedForLine(dispatches, orderId, line?.id || line?.demandId, ignoreId));

export const destinationName = (workspace, type, id) =>
  nameOf(type === 'Camp' ? workspace?.masters?.camps : workspace?.workSites, id);

export const reportGroupName = (workspace, type, id) => {
  if (type === 'category') return nameOf(workspace?.categories, id);
  if (type === 'camp') return nameOf(workspace?.masters?.camps, id);
  if (type === 'work-site') return nameOf(workspace?.workSites, id);
  return id || '—';
};

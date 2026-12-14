const getStatusLight = (targetDateStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(targetDateStr);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { color: 'grey', rawHex: '#6b7280', label: 'Past / Completed', priority: 1 };
  }
  if (diffDays === 0) {
    return { color: 'red', rawHex: '#ef4444', label: 'Today (Urgent)', priority: 4 };
  }
  if (diffDays <= 7) {
    return { color: 'yellow', rawHex: '#facc15', label: `${diffDays}d left`, priority: 3 };
  }
  if (diffDays <= 60) {
    return { color: 'green', rawHex: '#22c55e', label: `${diffDays}d left`, priority: 2 };
  }
  return { color: null, rawHex: null, label: 'Upcoming', priority: 0 };
};

module.exports = { getStatusLight };
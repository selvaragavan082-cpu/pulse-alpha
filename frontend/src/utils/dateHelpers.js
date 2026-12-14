export const formatDateKey = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getStatusLight = (targetDateStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(targetDateStr);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { color: 'var(--light-grey)', rawHex: '#6b7280', label: 'Past / Completed', priority: 1 };
  }
  if (diffDays === 0) {
    return { color: 'var(--light-red)', rawHex: '#ef4444', label: 'Today (Urgent)', priority: 4 };
  }
  if (diffDays <= 7) {
    return { color: 'var(--light-yellow)', rawHex: '#facc15', label: `${diffDays}d left`, priority: 3 };
  }
  if (diffDays <= 60) {
    return { color: 'var(--light-green)', rawHex: '#22c55e', label: `${diffDays}d left`, priority: 2 };
  }
  return { color: null, rawHex: null, label: 'Upcoming', priority: 0 };
};
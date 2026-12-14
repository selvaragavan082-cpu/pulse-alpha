const express = require('express');
const Document = require('../models/Document');
const ImportantDate = require('../models/ImportantDate');
const Career = require('../models/Career');
const Todo = require('../models/Todo');
const { protect } = require('../middleware/authMiddleware');
const { getStatusLight } = require('../utils/colorStatus');

const router = express.Router();

router.get('/sync', protect, async (req, res) => {
  try {
    const [docs, impDates, goals, todos] = await Promise.all([
      Document.find({ user: req.user._id }),
      ImportantDate.find({ user: req.user._id }),
      Career.find({ user: req.user._id }),
      Todo.find({ user: req.user._id }),
    ]);

    const events = [
      ...docs.map((d) => ({
        id: `doc-${d._id}`,
        date: d.expiryDate,
        title: d.title,
        category: 'Document Validity',
        detail: d.notes || 'Renewal / Expiry Check',
        photoUrl: d.photoUrl || null,
        status: getStatusLight(d.expiryDate),
      })),
      ...impDates.map((i) => ({
        id: `imp-${i._id}`,
        date: i.date,
        title: i.title,
        category: 'Important Date',
        detail: i.notes || 'Special Day / Reminder',
        status: getStatusLight(i.date),
      })),
      ...goals.map((g) => ({
        id: `car-${g._id}`,
        date: g.targetDate,
        title: g.title,
        category: 'Career Goal',
        detail: `Progress: ${g.progress}% completed`,
        status:
          g.progress >= 100
            ? { color: 'grey', rawHex: '#6b7280', label: '100% Achieved', priority: 1 }
            : getStatusLight(g.targetDate),
      })),
      ...todos.map((t) => ({
        id: `todo-${t._id}`,
        date: t.dueDate,
        title: t.title,
        category: 'To-Do Task',
        detail: t.completed ? 'Completed' : 'Pending Task',
        status: t.completed
          ? { color: 'grey', rawHex: '#6b7280', label: 'Done', priority: 1 }
          : getStatusLight(t.dueDate),
      })),
    ];

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { getStatusLight } from '../utils/dateHelpers';
import { apiRequest, uploadDocumentImage, SERVER_URL } from '../services/api';
import { useAuth } from './AuthContext';

const LifeDataContext = createContext();
const STORAGE_KEY = 'pulsealpha_web_data_v1';

const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) return `${SERVER_URL}${url}`;
  return url;
};

export const LifeDataProvider = ({ children }) => {
  const { user } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [importantDates, setImportantDates] = useState([]);
  const [healthLogs, setHealthLogs] = useState([]);
  const [careerGoals, setCareerGoals] = useState([]);
  const [todos, setTodos] = useState([]);
  const [sleepSettings, setSleepSettings] = useState({
    bedtime: '22:30',
    wakeTime: '06:30',
    screenOffEnabled: false,
  });

  useEffect(() => {
    const loadData = async () => {
      if (user?.token) {
        try {
          const [docsRes, datesRes, healthRes, careerRes, todosRes] = await Promise.all([
            apiRequest('/documents'),
            apiRequest('/important-dates'),
            apiRequest('/health'),
            apiRequest('/career'),
            apiRequest('/todos'),
          ]);

          setDocuments(
            docsRes.map((d) => ({ ...d, id: d._id, photoUrl: resolveMediaUrl(d.photoUrl) }))
          );
          setImportantDates(datesRes.map((i) => ({ ...i, id: i._id })));
          setHealthLogs(
            healthRes.map((h) => ({ ...h, id: h._id, voiceUrl: h.voiceNoteUrl || h.voiceUrl }))
          );
          setCareerGoals(careerRes.map((g) => ({ ...g, id: g._id })));
          setTodos(todosRes.map((t) => ({ ...t, id: t._id })));
          if (user.sleepSettings) setSleepSettings(user.sleepSettings);
          return;
        } catch (err) {
          console.warn('Backend unreachable, falling back to localStorage:', err.message);
        }
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setDocuments(parsed.documents || []);
          setImportantDates(parsed.importantDates || []);
          setHealthLogs(parsed.healthLogs || []);
          setCareerGoals(parsed.careerGoals || []);
          setTodos(parsed.todos || []);
          if (parsed.sleepSettings) setSleepSettings(parsed.sleepSettings);
        }
      } catch (e) {
        console.error('Failed to load local data:', e);
      }
    };

    loadData();
  }, [user]);

  useEffect(() => {
    if (!user?.token) {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ documents, importantDates, healthLogs, careerGoals, todos, sleepSettings })
        );
      } catch (e) {
        console.error('Failed to save local data:', e);
      }
    }
  }, [user, documents, importantDates, healthLogs, careerGoals, todos, sleepSettings]);

  // Documents
  const addDocument = async (doc) => {
    if (user?.token) {
      try {
        const uploadedPath = doc.photoUrl ? await uploadDocumentImage(doc.photoUrl) : '';
        const saved = await apiRequest('/documents', 'POST', {
          title: doc.title,
          expiryDate: doc.expiryDate,
          notes: doc.notes,
          photoUrl: uploadedPath,
        });
        setDocuments((prev) => [
          { ...saved, id: saved._id, photoUrl: resolveMediaUrl(saved.photoUrl) },
          ...prev,
        ]);
        return;
      } catch (err) {
        console.error('Document API error:', err.message);
      }
    }
    setDocuments((prev) => [{ id: Date.now().toString(), ...doc }, ...prev]);
  };

  const deleteDocument = async (id) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (user?.token) {
      try {
        await apiRequest(`/documents/${id}`, 'DELETE');
      } catch (err) {
        console.error('Delete document API error:', err.message);
      }
    }
  };

  // Important Dates
  const addImportantDate = async (item) => {
    if (user?.token) {
      try {
        const saved = await apiRequest('/important-dates', 'POST', item);
        setImportantDates((prev) => [{ ...saved, id: saved._id }, ...prev]);
        return;
      } catch (err) {
        console.error('ImportantDate API error:', err.message);
      }
    }
    setImportantDates((prev) => [{ id: Date.now().toString(), ...item }, ...prev]);
  };

  const deleteImportantDate = async (id) => {
    setImportantDates((prev) => prev.filter((item) => item.id !== id));
    if (user?.token) {
      try {
        await apiRequest(`/important-dates/${id}`, 'DELETE');
      } catch (err) {
        console.error('Delete important date API error:', err.message);
      }
    }
  };

  // Health Logs
  const addHealthLog = async (log) => {
    if (user?.token) {
      try {
        const saved = await apiRequest('/health', 'POST', {
          date: log.date,
          issueText: log.issueText,
          dietPlan: log.dietPlan,
          waterTarget: log.waterTarget,
          voiceNoteUrl: log.voiceUrl || '',
        });
        setHealthLogs((prev) => [
          { ...saved, id: saved._id, voiceUrl: saved.voiceNoteUrl },
          ...prev,
        ]);
        return;
      } catch (err) {
        console.error('Health API error:', err.message);
      }
    }
    setHealthLogs((prev) => [{ id: Date.now().toString(), ...log }, ...prev]);
  };

  const deleteHealthLog = async (id) => {
    setHealthLogs((prev) => prev.filter((log) => log.id !== id));
    if (user?.token) {
      try {
        await apiRequest(`/health/${id}`, 'DELETE');
      } catch (err) {
        console.error('Delete health log API error:', err.message);
      }
    }
  };

  // Career Goals
  const addCareerGoal = async (goal) => {
    if (user?.token) {
      try {
        const saved = await apiRequest('/career', 'POST', goal);
        setCareerGoals((prev) => [{ ...saved, id: saved._id }, ...prev]);
        return;
      } catch (err) {
        console.error('Career API error:', err.message);
      }
    }
    setCareerGoals((prev) => [{ id: Date.now().toString(), progress: 0, ...goal }, ...prev]);
  };

  const updateCareerProgress = async (id, progress) => {
    setCareerGoals((prev) => prev.map((g) => (g.id === id ? { ...g, progress } : g)));
    if (user?.token) {
      try {
        await apiRequest(`/career/${id}/progress`, 'PATCH', { progress });
      } catch (err) {
        console.error('Career progress API error:', err.message);
      }
    }
  };

  const deleteCareerGoal = async (id) => {
    setCareerGoals((prev) => prev.filter((g) => g.id !== id));
    if (user?.token) {
      try {
        await apiRequest(`/career/${id}`, 'DELETE');
      } catch (err) {
        console.error('Delete career goal API error:', err.message);
      }
    }
  };

  // To-Do List
  const addTodo = async (todo) => {
    if (user?.token) {
      try {
        const saved = await apiRequest('/todos', 'POST', todo);
        setTodos((prev) => [{ ...saved, id: saved._id }, ...prev]);
        return;
      } catch (err) {
        console.error('Todo API error:', err.message);
      }
    }
    setTodos((prev) => [{ id: Date.now().toString(), completed: false, ...todo }, ...prev]);
  };

  const toggleTodo = async (id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
    if (user?.token) {
      try {
        await apiRequest(`/todos/${id}/toggle`, 'PATCH');
      } catch (err) {
        console.error('Toggle todo API error:', err.message);
      }
    }
  };

  const deleteTodo = async (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (user?.token) {
      try {
        await apiRequest(`/todos/${id}`, 'DELETE');
      } catch (err) {
        console.error('Delete todo API error:', err.message);
      }
    }
  };

  // Sleep Control
  const updateSleepSettings = async (settings) => {
    const updated = { ...sleepSettings, ...settings };
    setSleepSettings(updated);
    if (user?.token) {
      try {
        await apiRequest('/users/sleep-settings', 'PUT', updated);
      } catch (err) {
        console.error('Sleep settings API error:', err.message);
      }
    }
  };

  const allCalendarEvents = useMemo(() => {
    const events = [];

    documents.forEach((doc) => {
      if (doc.expiryDate) {
        events.push({
          id: `doc-${doc.id}`,
          date: doc.expiryDate,
          title: doc.title,
          category: 'Document Validity',
          detail: doc.notes || 'Renewal / Expiry Check',
          photoUrl: doc.photoUrl || null,
          status: getStatusLight(doc.expiryDate),
        });
      }
    });

    importantDates.forEach((item) => {
      if (item.date) {
        events.push({
          id: `imp-${item.id}`,
          date: item.date,
          title: item.title,
          category: 'Important Date',
          detail: item.notes || 'Special Day / Reminder',
          status: getStatusLight(item.date),
        });
      }
    });

    careerGoals.forEach((goal) => {
      if (goal.targetDate) {
        const status =
          goal.progress >= 100
            ? { color: 'var(--light-grey)', rawHex: '#6b7280', label: '100% Achieved', priority: 1 }
            : getStatusLight(goal.targetDate);
        events.push({
          id: `car-${goal.id}`,
          date: goal.targetDate,
          title: goal.title,
          category: 'Career Goal',
          detail: `Progress: ${goal.progress}% completed`,
          status,
        });
      }
    });

    todos.forEach((todo) => {
      if (todo.dueDate) {
        const status = todo.completed
          ? { color: 'var(--light-grey)', rawHex: '#6b7280', label: 'Done', priority: 1 }
          : getStatusLight(todo.dueDate);
        events.push({
          id: `todo-${todo.id}`,
          date: todo.dueDate,
          title: todo.title,
          category: 'To-Do Task',
          detail: todo.completed ? 'Completed' : 'Pending Task',
          status,
        });
      }
    });

    return events;
  }, [documents, importantDates, careerGoals, todos]);

  const dateMarkers = useMemo(() => {
    const map = {};
    allCalendarEvents.forEach((ev) => {
      if (!ev.status?.color) return;
      const existing = map[ev.date];
      if (!existing || ev.status.priority > existing.priority) {
        map[ev.date] = ev.status;
      }
    });
    return map;
  }, [allCalendarEvents]);

  const getEventsByDate = (dateKey) => allCalendarEvents.filter((ev) => ev.date === dateKey);

  return (
    <LifeDataContext.Provider
      value={{
        documents,
        importantDates,
        healthLogs,
        careerGoals,
        todos,
        sleepSettings,
        addDocument,
        deleteDocument,
        addImportantDate,
        deleteImportantDate,
        addHealthLog,
        deleteHealthLog,
        addCareerGoal,
        updateCareerProgress,
        deleteCareerGoal,
        addTodo,
        toggleTodo,
        deleteTodo,
        updateSleepSettings,
        dateMarkers,
        getEventsByDate,
      }}
    >
      {children}
    </LifeDataContext.Provider>
  );
};

export const useLifeData = () => useContext(LifeDataContext);
const addDocument = async (docData) => {
  const payload = {
    title: docData.title,
    expiryDate: docData.expiryDate || '',
    notes: docData.notes || '',
    photoUrl: docData.fileUrl || docData.photoUrl || '',
    fileUrl: docData.fileUrl || docData.photoUrl || '',
    fileName: docData.fileName || '',
    mimeType: docData.mimeType || '',
    fileSize: docData.fileSize || 0,
  };
  // ... உங்கள் existing API post / state update code ...
};
'use client';

import { useState, useEffect } from 'react';

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [filter, setFilter] = useState('all');

  // Load todos from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('todos');
    if (stored) {
      try {
        setTodos(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse todos from localStorage', e);
      }
    }
  }, []);

  // Save todos to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (inputValue.trim() === '') return;
    const newTodo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
    };
    setTodos([...todos, newTodo]);
    setInputValue('');
  };

  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const saveEdit = () => {
    if (editValue.trim() === '') {
      deleteTodo(editingId);
    } else {
      setTodos(
        todos.map((todo) =>
          todo.id === editingId ? { ...todo, text: editValue.trim() } : todo
        )
      );
    }
    setEditingId(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (editingId !== null) {
        saveEdit();
      } else {
        addTodo();
      }
    } else if (e.key === 'Escape' && editingId !== null) {
      cancelEdit();
    }
  };

  const moveTodo = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= todos.length) return;
    const newTodos = [...todos];
    const temp = newTodos[index];
    newTodos[index] = newTodos[newIndex];
    newTodos[newIndex] = temp;
    setTodos(newTodos);
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>To-Do List</h1>

      <div style={styles.inputContainer}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a new task..."
          style={styles.input}
        />
        <button onClick={addTodo} style={styles.addButton}>
          Add
        </button>
      </div>

      <div style={styles.filters}>
        <button
          onClick={() => setFilter('all')}
          style={filter === 'all' ? styles.filterActive : styles.filterButton}
        >
          All
        </button>
        <button
          onClick={() => setFilter('active')}
          style={filter === 'active' ? styles.filterActive : styles.filterButton}
        >
          Active
        </button>
        <button
          onClick={() => setFilter('completed')}
          style={filter === 'completed' ? styles.filterActive : styles.filterButton}
        >
          Completed
        </button>
      </div>

      <ul style={styles.list}>
        {filteredTodos.map((todo, index) => (
          <li key={todo.id} style={styles.listItem}>
            {editingId === todo.id ? (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={saveEdit}
                autoFocus
                style={styles.editInput}
              />
            ) : (
              <>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  style={styles.checkbox}
                />
                <span
                  style={{
                    ...styles.todoText,
                    textDecoration: todo.completed ? 'line-through' : 'none',
                    color: todo.completed ? '#888' : '#333',
                  }}
                >
                  {todo.text}
                </span>
                <div style={styles.actions}>
                  <button
                    onClick={() => startEdit(todo)}
                    style={styles.actionButton}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    style={styles.actionButton}
                    title="Delete"
                  >
                    🗑️
                  </button>
                  <button
                    onClick={() => moveTodo(index, -1)}
                    style={styles.actionButton}
                    disabled={index === 0}
                    title="Move up"
                  >
                    ⬆️
                  </button>
                  <button
                    onClick={() => moveTodo(index, 1)}
                    style={styles.actionButton}
                    disabled={index === todos.length - 1}
                    title="Move down"
                  >
                    ⬇️
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p style={styles.emptyMessage}>No tasks yet. Add one above!</p>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '600px',
    margin: '40px auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  title: {
    textAlign: 'center',
    color: '#333',
    marginBottom: '20px',
  },
  inputContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  input: {
    flex: 1,
    padding: '10px 15px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    outline: 'none',
  },
  addButton: {
    padding: '10px 20px',
    fontSize: '16px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  filters: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '20px',
  },
  filterButton: {
    padding: '8px 16px',
    fontSize: '14px',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  filterActive: {
    padding: '8px 16px',
    fontSize: '14px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  list: {
    listStyle: 'none',
    padding: 0,
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px',
    borderBottom: '1px solid #eee',
    gap: '10px',
  },
  checkbox: {
    marginRight: '10px',
  },
  todoText: {
    flex: 1,
    fontSize: '16px',
  },
  actions: {
    display: 'flex',
    gap: '5px',
  },
  actionButton: {
    padding: '5px 8px',
    fontSize: '14px',
    backgroundColor: 'transparent',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  editInput: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '16px',
    border: '1px solid #4CAF50',
    borderRadius: '4px',
    outline: 'none',
  },
  emptyMessage: {
    textAlign: 'center',
    color: '#888',
    marginTop: '20px',
  },
};

export default TodoApp;

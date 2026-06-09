import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import TodoApp from '../components/TodoApp';

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: vi.fn((key) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('TodoApp', () => {
  beforeEach(() => {
    localStorageMock.clear();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
  });

  describe('Initial Render', () => {
    it('should render the title', () => {
      render(<TodoApp />);
      expect(screen.getByText('To-Do List')).toBeInTheDocument();
    });

    it('should render an input field for adding todos', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      expect(input).toBeInTheDocument();
    });

    it('should render filter buttons', () => {
      render(<TodoApp />);
      expect(screen.getByText('All')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
    });

    it('should show empty message when no todos exist', () => {
      render(<TodoApp />);
      expect(
        screen.getByText('No tasks yet. Add one above!')
      ).toBeInTheDocument();
    });
  });

  describe('Adding Todos', () => {
    it('should add a new todo when clicking Add button', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      expect(screen.getByText('Test task')).toBeInTheDocument();
    });

    it('should add a new todo when pressing Enter', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(screen.getByText('Test task')).toBeInTheDocument();
    });

    it('should not add empty todos', () => {
      render(<TodoApp />);
      const addButton = screen.getByText('Add');

      fireEvent.click(addButton);

      expect(
        screen.getByText('No tasks yet. Add one above!')
      ).toBeInTheDocument();
    });

    it('should clear input after adding todo', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      expect(input.value).toBe('');
    });
  });

  describe('Completing Todos', () => {
    it('should toggle todo completion when checkbox is clicked', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      const todoText = screen.getByText('Test task');
      expect(todoText.style.textDecoration).toBe('line-through');
    });
  });

  describe('Deleting Todos', () => {
    it('should delete a todo when delete button is clicked', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      const deleteButton = screen.getByTitle('Delete');
      fireEvent.click(deleteButton);

      expect(
        screen.getByText('No tasks yet. Add one above!')
      ).toBeInTheDocument();
    });
  });

  describe('Editing Todos', () => {
    it('should enter edit mode when edit button is clicked', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      const editButton = screen.getByTitle('Edit');
      fireEvent.click(editButton);

      const editInput = screen.getByRole('textbox');
      expect(editInput).toBeInTheDocument();
    });

    it('should save edited todo on Enter key', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      const editButton = screen.getByTitle('Edit');
      fireEvent.click(editButton);

      const editInput = screen.getByRole('textbox');
      fireEvent.change(editInput, { target: { value: 'Updated task' } });
      fireEvent.keyDown(editInput, { key: 'Enter' });

      expect(screen.getByText('Updated task')).toBeInTheDocument();
    });

    it('should cancel editing on Escape key', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      const editButton = screen.getByTitle('Edit');
      fireEvent.click(editButton);

      const editInput = screen.getByRole('textbox');
      fireEvent.keyDown(editInput, { key: 'Escape' });

      expect(screen.getByText('Test task')).toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('should delete todo if edited to empty and saved', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      const editButton = screen.getByTitle('Edit');
      fireEvent.click(editButton);

      const editInput = screen.getByRole('textbox');
      fireEvent.change(editInput, { target: { value: '' } });
      fireEvent.keyDown(editInput, { key: 'Enter' });

      expect(
        screen.getByText('No tasks yet. Add one above!')
      ).toBeInTheDocument();
    });
  });

  describe('Filtering Todos', () => {
    it('should show all todos by default', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: 'Task 2' } });
      fireEvent.click(addButton);

      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
    });

    it('should filter active todos', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: 'Task 2' } });
      fireEvent.click(addButton);

      // Complete first task
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]);

      // Filter by active
      fireEvent.click(screen.getByText('Active'));

      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.queryByText('Task 1')).not.toBeInTheDocument();
    });

    it('should filter completed todos', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: 'Task 2' } });
      fireEvent.click(addButton);

      // Complete first task
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]);

      // Filter by completed
      fireEvent.click(screen.getByText('Completed'));

      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.queryByText('Task 2')).not.toBeInTheDocument();
    });
  });

  describe('Reordering Todos', () => {
    it('should move todo up when up arrow is clicked', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: 'Task 2' } });
      fireEvent.click(addButton);

      // Move second task up
      const moveUpButtons = screen.getAllByTitle('Move up');
      fireEvent.click(moveUpButtons[1]);

      const todos = screen.getAllByRole('listitem');
      expect(todos[0]).toHaveTextContent('Task 2');
      expect(todos[1]).toHaveTextContent('Task 1');
    });

    it('should move todo down when down arrow is clicked', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);
      fireEvent.change(input, { target: { value: 'Task 2' } });
      fireEvent.click(addButton);

      // Move first task down
      const moveDownButtons = screen.getAllByTitle('Move down');
      fireEvent.click(moveDownButtons[0]);

      const todos = screen.getAllByRole('listitem');
      expect(todos[0]).toHaveTextContent('Task 2');
      expect(todos[1]).toHaveTextContent('Task 1');
    });

    it('should disable move up for first item', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);

      const moveUpButton = screen.getByTitle('Move up');
      expect(moveUpButton).toBeDisabled();
    });

    it('should disable move down for last item', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Task 1' } });
      fireEvent.click(addButton);

      const moveDownButton = screen.getByTitle('Move down');
      expect(moveDownButton).toBeDisabled();
    });
  });

  describe('LocalStorage Persistence', () => {
    it('should save todos to localStorage', () => {
      render(<TodoApp />);
      const input = screen.getByPlaceholderText('Add a new task...');
      const addButton = screen.getByText('Add');

      fireEvent.change(input, { target: { value: 'Test task' } });
      fireEvent.click(addButton);

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('should load todos from localStorage on mount', () => {
      const mockTodos = JSON.stringify([
        { id: 1, text: 'Existing task', completed: false },
      ]);
      localStorageMock.getItem.mockReturnValue(mockTodos);

      render(<TodoApp />);

      expect(screen.getByText('Existing task')).toBeInTheDocument();
    });
  });
});

import { useCallback, useEffect, useReducer } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useDebounce } from '../hooks/useDebounce.jsx';
import {
  TODO_ACTIONS,
  initialTodoState,
  todoReducer,
} from '../reducers/todoReducer.js';
import TodoList from '../features/Todos/TodoList/TodoList.jsx';
import TodoForm from '../features/Todos/TodoForm.jsx';
import FilterInput from '../shared/FilterInput.jsx';
import SortBy from '../shared/SortBy.jsx';

  
function TodosPage() {
  const { token } = useAuth();

  const [state, dispatch] = useReducer(todoReducer, initialTodoState);
  const {
    todoList,
    error,
    filterError,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    dataVersion,
  } = state;

  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  function handleFilterChange(newTerm) {
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: {
        filterTerm: newTerm,
      }
    });
  }

  const invalidateCache = useCallback(() => {
    dispatch({ type: TODO_ACTIONS.INCREMENT_DATA_VERSION });
  }, []);
 
  useEffect(() => {
    async function fetchTodos(token) {
      dispatch({ type: TODO_ACTIONS.FETCH_START });
      try {
        const paramsObject = {
          sortBy,
          sortDirection,
          limit: 100,
        };
        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }
        const params = new URLSearchParams(paramsObject);

        const response = await fetch(`/api/tasks?${params}`, {
          headers: {
            "X-CSRF-TOKEN": token,
          },
          credentials: "include",
        });

        const data = await response.json();

        if (response.status === 200) {
          dispatch({ 
            type: TODO_ACTIONS.FETCH_SUCCESS,
            payload: data,
          });
        } else if (response.status === 401) {
          dispatch({
            type: TODO_ACTIONS.FETCH_ERROR,
            payload: {
              message: `401 Unauthorized: ${data?.message}`,
              isFilterError: false,
            }
          });
        } else {
          dispatch({
            type: TODO_ACTIONS.FETCH_ERROR,
            payload: {
              message: `Error fetching todos: ${data?.message}`,
              isFilterError: false,
            }
          });
        }
      } catch(error) {
        if (debouncedFilterTerm || sortBy !== 'createdAt' || sortDirection !== 'desc') {
          dispatch({
            type: TODO_ACTIONS.FETCH_ERROR,
            payload: {
              message: `Error filtering/sorting todos: ${error.message}`,
              isFilterError: true,
            }
          });
        } else {
          dispatch({
            type: TODO_ACTIONS.FETCH_ERROR,
            payload: {
              message: `Error: ${error.name} | ${error.message}`,
              isFilterError: false,
            }
          });
        }
      }
    }

    if (token) {
      fetchTodos(token);
    }
    
  }, [token, sortBy, sortDirection, debouncedFilterTerm]);

  async function addTodo(todoTitle) {
    const newTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: {
        newTodo: newTodo,
      },
    });

    try {
      const response = await fetch("/api/tasks" , {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({ 
          "title": newTodo.title,
          "isCompleted": newTodo.isCompleted,
        })
      });

      const serverTodo = await response.json();
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        payload: {
          newTodo: newTodo,
          serverTodo: serverTodo,
        },
      });
      invalidateCache();

    } catch(error) {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          message: `Failed to add todo: ${error.message}`,
          newTodo: newTodo,
        },
      });
    }
  }

  async function completeTodo(id) {
    for (const todo of todoList) {
      if (todo.id === id) {
        const originalTodo = todo;
        const completedTodo = {...todo, isCompleted: true};

        dispatch({
          type: TODO_ACTIONS.COMPLETE_TODO_START,
          payload: {
            id: id,
            completedTodo: completedTodo,
          }
        })

        try {
          const response = await fetch(`/api/tasks/${id}`, {
            method: "PATCH",
            headers: { 
              "Content-Type": "application/json",
              "X-CSRF-TOKEN": token,
            },
            credentials: "include",
            body: JSON.stringify({ 
              "isCompleted": true,
            })
          });

          const serverTodo = await response.json();

          dispatch({
            type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
            payload: {
              serverTodo: serverTodo,
            }
          })
          invalidateCache();

        } catch(error) {
          dispatch({
            type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
            payload: {
              message: `Failed to mark todo as completed. ${error.message}`,
              id: id,
              originalTodo: originalTodo,
            }
          })
        }
      } 
    } 
  }

  async function updateTodo(editedTodo) {
    for (const todo of todoList) {
      if (todo.id === editedTodo.id) {
        const originalTodo = todo;

        dispatch({
          type: TODO_ACTIONS.UPDATE_TODO_START,
          payload: {
            editedTodo: editedTodo,
          }
        })

        try {
          const response = await fetch(`/api/tasks/${editedTodo.id}`, {
            method: "PATCH",
            headers: { 
              "Content-Type": "application/json",
              "X-CSRF-TOKEN": token,
            },
            credentials: "include",
            body: JSON.stringify({
              "title": editedTodo.title, 
              "isCompleted": editedTodo.isCompleted,
            })
          });

          const serverTodo = await response.json();

          dispatch({
            type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
            payload: {
              serverTodo: serverTodo,
            }
          })
          invalidateCache();

        } catch(error) {
          dispatch({
            type: TODO_ACTIONS.UPDATE_TODO_ERROR,
            payload: {
              message: `Failed to upload edited todo. ${error.message}`,
              editedTodo: editedTodo,
              originalTodo: originalTodo,
            }
          })
        }
      }
    }
  }

  return (
    <div>
      { isTodoListLoading && <p>Loading...</p> }
      { error && 
        <div>
          <p>{error}</p> 
          <button
            type="button"
            onClick={() => dispatch({ type: TODO_ACTIONS.CLEAR_ERROR })}
          >
            Clear Error
          </button>
        </div>
      }
      { filterError && 
        <div>
          <p>{filterError}</p> 
          <button
            type="button"
            onClick={() => dispatch({ type: TODO_ACTIONS.CLEAR_FILTER_ERROR })}
          >
            Clear Error
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: TODO_ACTIONS.RESET_FILTERS })}
          >
            Reset Filters
          </button>
        </div>
      }
      <SortBy
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortByChange={(newSortBy) =>
        dispatch({
          type: TODO_ACTIONS.SET_SORT,
          payload: { 
            sortBy: newSortBy,
            sortDirection: sortDirection },
        })}
        onSortDirectionChange={(newSortDirection) =>
        dispatch({
          type: TODO_ACTIONS.SET_SORT,
          payload: { 
            sortBy: sortBy,
            sortDirection: newSortDirection, 
          },
        })}
      />
      <FilterInput filterTerm={filterTerm} onFilterChange={handleFilterChange}/>
      <TodoForm onAddTodo={addTodo} />
      <TodoList 
        todoList={todoList}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        dataVersion={dataVersion}
      />
    </div>
  )
}

export default TodosPage;
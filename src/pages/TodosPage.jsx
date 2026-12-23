import { useCallback, useEffect, useReducer } from 'react';
import { useSearchParams } from 'react-router';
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
import StatusFilter from '../shared/StatusFilter.jsx';

  
function TodosPage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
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
  const statusFilter = searchParams.get('status') || 'all';
  const pageParam = parseInt(searchParams.get('page') ?? '1', 10);
  const limitParam = parseInt(searchParams.get('limit') ?? '99', 10);
  const page = Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1;
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 99;

  function handleFilterChange(newTerm) {
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: {
        filterTerm: newTerm,
      }
    });
  }

  function handlePageChange(nextPage) {
    const safePage = Math.max(1, nextPage);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("page", String(safePage));
    nextParams.set("limit", String(limit));
    setSearchParams(nextParams);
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
          page: String(page),
          limit: String(limit),
        };
        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }
        const params = new URLSearchParams(paramsObject);

        const response = await fetch(`/api/tasks?${params.toString()}`, {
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
              message: `Error fetching todos: No additional tasks found for the user.`,
              isFilterError: false,
            }
          });
        }
      } catch(error) {
        if (debouncedFilterTerm || sortBy !== 'createdAt' || sortDirection !== 'asc') {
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
    
  }, [token, sortBy, sortDirection, debouncedFilterTerm, page, limit]);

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

  async function deleteTodo(id) {
    for (const todo of todoList) {
      if (todo.id === id) {
        dispatch({
          type: TODO_ACTIONS.DELETE_TODO_START,
          payload: {
            todo: todo,
          }
        })

        try {
          const response = await fetch(`/api/tasks/${id}`, {
            method: "DELETE",
            headers: { 
              "Content-Type": "application/json",
              "X-CSRF-TOKEN": token,
            },
            credentials: "include",
          });
          await response.json();
          invalidateCache();
        } catch(error) {
          dispatch({
            type: TODO_ACTIONS.DELETE_TODO_ERROR,
            payload: {
              message: `Failed to delete todo. ${error.message}`,
              todo: todo,
            }
          })
        }
      } 
    } 
  }

  return (
    <>
      <div className="space-x-2 space-y-1 mb-4">
        { isTodoListLoading && <p>Loading...</p> }
        { error && 
          <div>
            <p>{error}</p> 
            <button
              type="button"
              onClick={() => dispatch({ type: TODO_ACTIONS.CLEAR_ERROR })}
              className="btn btn-outline"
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
              className="btn btn-outline"
            >
              Clear Error
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: TODO_ACTIONS.RESET_FILTERS })}
              className="btn btn-outline"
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
        <StatusFilter />
        <FilterInput filterTerm={filterTerm} onFilterChange={handleFilterChange}/>
        <TodoForm onAddTodo={addTodo} />
      </div>
      <TodoList 
        todoList={todoList}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        onDeleteTodo={deleteTodo}
        dataVersion={dataVersion}
        statusFilter={statusFilter}
      />
      <div className="mt-4 mb-4">
        <button
          type="button"
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1}
          className="btn"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => handlePageChange(page + 1)}
          className="btn"
        >
          Next
        </button>
      </div>
      <p>Page {page}</p>
    </>
  )
}

export default TodosPage;
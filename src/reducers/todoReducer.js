export const TODO_ACTIONS = {
  FETCH_START: "FETCH_START",
  FETCH_SUCCESS: "FETCH_SUCCESS",
  FETCH_ERROR: "FETCH_ERROR",
  ADD_TODO_START: "ADD_TODO_START",
  ADD_TODO_SUCCESS: "ADD_TODO_SUCCESS",
  ADD_TODO_ERROR: "ADD_TODO_ERROR",
  COMPLETE_TODO_START: "COMPLETE_TODO_START",
  COMPLETE_TODO_SUCCESS: "COMPLETE_TODO_SUCCESS",
  COMPLETE_TODO_ERROR: "COMPLETE_TODO_ERROR",
  UPDATE_TODO_START: "UPDATE_TODO_START",
  UPDATE_TODO_SUCCESS: "UPDATE_TODO_SUCCESS",
  UPDATE_TODO_ERROR: "UPDATE_TODO_ERROR",
  DELETE_TODO_START: "DELETE_TODO_START",
  DELETE_TODO_ERROR: "DELETE_TODO_ERROR",
  SET_SORT: "SET_SORT",
  SET_FILTER: "SET_FILTER",
  CLEAR_ERROR: "CLEAR_ERROR",
  CLEAR_FILTER_ERROR: "CLEAR_FILTER_ERROR",
  RESET_FILTERS: "RESET_FILTERS",
  INCREMENT_DATA_VERSION: "INCREMENT_DATA_VERSION",
};

export const initialTodoState = {
  todoList: [],
  error: "",
  filterError: "",
  isTodoListLoading: false, 
  sortBy: "createdAt",
  sortDirection: "asc",
  filterTerm: "",
  dataVersion: 0,
}

export function todoReducer(state, action) {
  switch(action.type) {
    // initial fetch
    case TODO_ACTIONS.FETCH_START:
      return {
        ...state, 
        isTodoListLoading: true,
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        todoList: action.payload.tasks,
        error: "",
        filterError: "",
        isTodoListLoading: false,
      }
    case TODO_ACTIONS.FETCH_ERROR:
      if (action.payload.isFilterError) {
        return {
          ...state,
          error: "",
          filterError: action.payload.message, 
          isTodoListLoading: false, 
        }
      } else {
        return {
          ...state,
          error: action.payload.message,
          filterError: "", 
          isTodoListLoading: false, 
        }
      }
    // add, complete, update, delete todo
    case TODO_ACTIONS.ADD_TODO_START:
      return {
        ...state, 
        todoList: [action.payload.newTodo, ...state.todoList],
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.ADD_TODO_SUCCESS:
      return {
        ...state, 
        todoList: state.todoList.map(todo => (
          todo.id === action.payload.newTodo.id ? action.payload.serverTodo : todo
        )),
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.ADD_TODO_ERROR:
      return {
        ...state, 
        todoList: [...state.todoList.filter(
          (todo) => (todo.id !== action.payload.newTodo.id)
        )],
        error: action.payload.message,
        filterError: "",
      }
    case TODO_ACTIONS.COMPLETE_TODO_START:
      return {
      ...state, 
      todoList: state.todoList.map(todo => (
        todo.id === action.payload.id ? action.payload.completedTodo : todo
      )),
      error: "",
      filterError: "",
    }
    case TODO_ACTIONS.COMPLETE_TODO_SUCCESS:
      return {
        ...state, 
        todoList: state.todoList.map(todo => (
          todo.id === action.payload.serverTodo.id ? action.payload.serverTodo : todo
        )),
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.COMPLETE_TODO_ERROR:
      return {
        ...state, 
        todoList: state.todoList.map(todo => (
          todo.id === action.payload.id ? action.payload.originalTodo : todo
        )),
        error: action.payload.message,
        filterError: "",
      }
    case TODO_ACTIONS.UPDATE_TODO_START:
      return {
        ...state, 
        todoList: state.todoList.map(todo => (
          todo.id === action.payload.editedTodo.id ? action.payload.editedTodo : todo
        )),
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.UPDATE_TODO_SUCCESS:
      return {
        ...state, 
        todoList: state.todoList.map(todo => (
          todo.id === action.payload.serverTodo.id ? action.payload.serverTodo : todo
        )),
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.UPDATE_TODO_ERROR:
      return {
        ...state, 
        todoList: state.todoList.map(todo => (
          todo.id === action.payload.editedTodo.id ? action.payload.originalTodo : todo
        )),
        error: action.payload.message,
        filterError: "",
      }
    case TODO_ACTIONS.DELETE_TODO_START:
      return {
        ...state, 
        todoList: [...state.todoList.filter(
          (todo) => (todo.id !== action.payload.todo.id)
        )],
        error: "",
        filterError: "",
      }
    case TODO_ACTIONS.DELETE_TODO_ERROR:
      return {
        ...state, 
        todoList: [...state.todoList, action.payload.todo],
        error: action.payload.message,
        filterError: "",
      }
    // sorting, filtering, error handling
    case TODO_ACTIONS.SET_SORT: 
      return {
        ...state,
        sortBy: action.payload.sortBy,
        sortDirection: action.payload.sortDirection,
      }
    case TODO_ACTIONS.SET_FILTER:
      return {
        ...state,
        filterTerm: action.payload.filterTerm,
      }
    case TODO_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: "",
      }
      case TODO_ACTIONS.CLEAR_FILTER_ERROR:
      return {
        ...state,
        filterError: "",
      }
    case TODO_ACTIONS.RESET_FILTERS: 
      return {
        ...state,
        sortBy: "createdAt",
        sortDirection: "asc",
        filterTerm: "",
        filterError: "",
      }
    // data version
    case TODO_ACTIONS.INCREMENT_DATA_VERSION: {
      const newDataVersion = state.dataVersion + 1;
      return {
        ...state,
        dataVersion: newDataVersion,
      }
    }
    default: 
      throw new Error(`Unknown action type: ${action.type}`);

  }
}
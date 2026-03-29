import { createContext, useContext, useReducer } from 'react';

// Create context
const ThemeContext = createContext();

// Initial state
const initialState = {
  darkMode: false,
  sidebarOpen: false,
  notificationsOpen: false,
};

// Reducer
const themeReducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return {
        ...state,
        darkMode: !state.darkMode,
      };
    case 'SET_THEME':
      return {
        ...state,
        darkMode: action.payload,
      };
    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        sidebarOpen: !state.sidebarOpen,
      };
    case 'OPEN_SIDEBAR':
      return {
        ...state,
        sidebarOpen: true,
      };
    case 'CLOSE_SIDEBAR':
      return {
        ...state,
        sidebarOpen: false,
      };
    case 'TOGGLE_NOTIFICATIONS':
      return {
        ...state,
        notificationsOpen: !state.notificationsOpen,
      };
    case 'CLOSE_NOTIFICATIONS':
      return {
        ...state,
        notificationsOpen: false,
      };
    default:
      return state;
  }
};

// Provider component
export const ThemeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(themeReducer, initialState);

  // Apply dark mode to body
  if (state.darkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  return (
    <ThemeContext.Provider value={{ state, dispatch }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export default ThemeContext;

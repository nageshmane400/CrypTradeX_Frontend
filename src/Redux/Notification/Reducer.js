import * as types from "./ActionTypes";

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

const notificationReducer = (state = initialState, action) => {
  switch (action.type) {
    case types.GET_NOTIFICATIONS_REQUEST:
    case types.MARK_NOTIFICATION_READ_REQUEST:
    case types.MARK_ALL_NOTIFICATIONS_READ_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case types.GET_NOTIFICATIONS_SUCCESS: {
      const notifications = action.payload?.notifications || [];
      const unreadCount =
        typeof action.payload?.unreadCount === "number"
          ? action.payload.unreadCount
          : notifications.filter((item) => !item.read).length;
      return {
        ...state,
        notifications,
        unreadCount,
        loading: false,
        error: null,
      };
    }

    case types.MARK_NOTIFICATION_READ_SUCCESS: {
      const updated = action.payload;
      const notifications = state.notifications.map((item) =>
        item.id === updated?.id ? { ...item, ...updated, read: true } : item
      );
      return {
        ...state,
        notifications,
        unreadCount: notifications.filter((item) => !item.read).length,
        loading: false,
      };
    }

    case types.MARK_ALL_NOTIFICATIONS_READ_SUCCESS:
      return {
        ...state,
        notifications: state.notifications.map((item) => ({
          ...item,
          read: true,
        })),
        unreadCount: 0,
        loading: false,
      };

    case types.GET_NOTIFICATIONS_FAILURE:
    case types.MARK_NOTIFICATION_READ_FAILURE:
    case types.MARK_ALL_NOTIFICATIONS_READ_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
};

export default notificationReducer;

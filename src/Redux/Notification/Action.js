import api from "@/Api/api";
import * as types from "./ActionTypes";

const authConfig = (jwt) =>
  jwt ? { headers: { Authorization: `Bearer ${jwt}` } } : undefined;

export const getNotifications = (jwt) => async (dispatch) => {
  dispatch({ type: types.GET_NOTIFICATIONS_REQUEST });
  try {
    const response = await api.get("/api/notifications", authConfig(jwt));
    dispatch({
      type: types.GET_NOTIFICATIONS_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    dispatch({
      type: types.GET_NOTIFICATIONS_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const markNotificationAsRead = ({ jwt, id }) => async (dispatch) => {
  dispatch({ type: types.MARK_NOTIFICATION_READ_REQUEST });
  try {
    const response = await api.patch(
      `/api/notifications/${id}/read`,
      {},
      authConfig(jwt)
    );
    dispatch({
      type: types.MARK_NOTIFICATION_READ_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    dispatch({
      type: types.MARK_NOTIFICATION_READ_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const markAllNotificationsAsRead = (jwt) => async (dispatch) => {
  dispatch({ type: types.MARK_ALL_NOTIFICATIONS_READ_REQUEST });
  try {
    await api.patch("/api/notifications/read-all", {}, authConfig(jwt));
    dispatch({ type: types.MARK_ALL_NOTIFICATIONS_READ_SUCCESS });
  } catch (error) {
    dispatch({
      type: types.MARK_ALL_NOTIFICATIONS_READ_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
  }
};

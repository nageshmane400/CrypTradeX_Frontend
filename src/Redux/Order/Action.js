import api from '@/Api/api';
import { toast } from '@/components/ui/use-toast';
import { getAssetDetails } from '../Assets/Action';
import { getUserWallet } from '../Wallet/Action';
import * as types from './ActionTypes';

// Action Creators
export const payOrder = ({ jwt, orderData, amount }) => async (dispatch) => {
  dispatch({ type: types.PAY_ORDER_REQUEST });

  try {
    const response = await api.post('/api/orders/pay', orderData, {
      headers: {
        Authorization: `Bearer ${jwt}`
      },
    });

    dispatch({
      type: types.PAY_ORDER_SUCCESS,
      payload: response.data,
      amount
    });
    dispatch(getUserWallet(jwt));
    if (orderData?.coinId) {
      dispatch(getAssetDetails({ coinId: orderData.coinId, jwt }));
    }
    toast({
      title: `${orderData?.orderType || 'Trade'} Order Successful`,
      description: `${orderData?.quantity} ${response.data?.orderItem?.coin?.symbol?.toUpperCase() || orderData?.coinId} ($${response.data?.price ?? amount})`,
    });
  } catch (error) {
    const errorMessage =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Order failed';
    dispatch({
      type: types.PAY_ORDER_FAILURE,
      error: errorMessage,
    });
    toast({
      variant: 'destructive',
      title: 'Trade Failed',
      description: errorMessage,
    });
  }
};

export const getOrderById = (jwt, orderId) => async (dispatch) => {
  dispatch({ type: types.GET_ORDER_REQUEST });

  try {
    const response = await api.get(`/api/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${jwt}`
      },
    });

    dispatch({
      type: types.GET_ORDER_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    dispatch({
      type: types.GET_ORDER_FAILURE,
      error: error.message,
    });
  }
};

export const getAllOrdersForUser = ({ jwt, orderType, assetSymbol }) => async (dispatch) => {
  dispatch({ type: types.GET_ALL_ORDERS_REQUEST });

  try {
    const response = await api.get('/api/orders', {
      headers: {
        Authorization: `Bearer ${jwt}`
      },
      params: {
        order_type: orderType,
        asset_symbol: assetSymbol,
      },
    });

    dispatch({
      type: types.GET_ALL_ORDERS_SUCCESS,
      payload: response.data,

    });
    console.log("order success", response.data)
  } catch (error) {
    console.log("error ", error)
    dispatch({
      type: types.GET_ALL_ORDERS_FAILURE,
      error: error.message,
    });
  }
};

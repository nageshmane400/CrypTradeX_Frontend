import {
  FETCH_COIN_LIST_REQUEST,
  FETCH_COIN_LIST_SUCCESS,
  FETCH_COIN_LIST_FAILURE,
  FETCH_MARKET_CHART_REQUEST,
  FETCH_MARKET_CHART_SUCCESS,
  FETCH_MARKET_CHART_FAILURE,
  FETCH_OHLC_CHART_REQUEST,
  FETCH_OHLC_CHART_SUCCESS,
  FETCH_OHLC_CHART_FAILURE,
  FETCH_COIN_BY_ID_REQUEST,
  FETCH_COIN_BY_ID_SUCCESS,
  FETCH_COIN_BY_ID_FAILURE,
  FETCH_COIN_DETAILS_REQUEST,
  FETCH_COIN_DETAILS_SUCCESS,
  FETCH_COIN_DETAILS_FAILURE,
  FETCH_TOP_50_COINS_SUCCESS,
  SEARCH_COIN_SUCCESS,
  SEARCH_COIN_FAILURE,
  SEARCH_COIN_REQUEST,
  FETCH_TOP_50_COINS_REQUEST,
  FETCH_TOP_50_COINS_FAILURE,
  FETCH_TRADING_COINS_REQUEST,
  FETCH_TRADING_COINS_SUCCESS,
  FETCH_TRADING_COINS_FAILURE,
} from "./ActionTypes";

const initialState = {
  coinList: [],
  top50: [],
  tradingCoins: [],
  searchCoinList: [],
  marketChart: { data: [], loading: false },
  ohlcChart: { data: [], loading: false },
  coinById: null,
  coinDetails: null,
  loading: false,
  error: null,
};

const coinReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_COIN_LIST_REQUEST:
    case FETCH_COIN_BY_ID_REQUEST:
    case FETCH_COIN_DETAILS_REQUEST:
    case SEARCH_COIN_REQUEST:
    case FETCH_TOP_50_COINS_REQUEST:
    case FETCH_TRADING_COINS_REQUEST:
      return { ...state, loading: true, error: null };

    case FETCH_MARKET_CHART_REQUEST:
      return {
        ...state,
        marketChart: { loading: true, data: [] },
        error: null,
      };
    case FETCH_OHLC_CHART_REQUEST:
      return {
        ...state,
        ohlcChart: { loading: true, data: [] },
        error: null,
      };
    case FETCH_COIN_LIST_SUCCESS:
      return {
        ...state,
        coinList: action.payload,
        loading: false,
        error: null,
      };
   

    case FETCH_TOP_50_COINS_SUCCESS:
      return {
        ...state,
        top50: action.payload,
        loading: false,
        error: null,
      };
    case FETCH_TRADING_COINS_SUCCESS: {
      const normalized = (action.payload?.coins || []).map(({ item }) => ({
        id: item.id,
        name: item.name,
        symbol: item.symbol,
        image: item.large || item.small || item.thumb,
        current_price: item.data?.price ?? "-",
        market_cap: item.data?.market_cap ?? "-",
        total_volume: item.data?.total_volume ?? "-",
        market_cap_change_percentage_24h:
          item.data?.price_change_percentage_24h?.usd ?? 0,
      }));
      return {
        ...state,
        tradingCoins: normalized,
        loading: false,
        error: null,
      };
    }
    case FETCH_MARKET_CHART_SUCCESS:
      return {
        ...state,
        marketChart: { data: action.payload.prices, loading: false },
        error: null,
      };
    case FETCH_OHLC_CHART_SUCCESS: {
      const candles = Array.isArray(action.payload)
        ? action.payload.map(([timestamp, open, high, low, close]) => ({
            x: new Date(timestamp),
            y: [open, high, low, close],
          }))
        : [];
      return {
        ...state,
        ohlcChart: { data: candles, loading: false },
        error: null,
      };
    }
    case FETCH_COIN_BY_ID_SUCCESS:
      return {
        ...state,
        coinDetails: action.payload,
        loading: false,
        error: null,
      };
    case SEARCH_COIN_SUCCESS:
      return {
        ...state,
        searchCoinList: action.payload.coins,
        loading: false,
        error: null,
      };
    case FETCH_COIN_DETAILS_SUCCESS:
      return {
        ...state,
        coinDetails: action.payload,
        loading: false,
        error: null,
      };

    case FETCH_MARKET_CHART_FAILURE:
      return {
        ...state,
        marketChart: { loading: false, data: [] },
        error: null,
      };
    case FETCH_OHLC_CHART_FAILURE:
      return {
        ...state,
        ohlcChart: { loading: false, data: [] },
        error: action.payload,
      };
    case FETCH_COIN_LIST_FAILURE:
    case SEARCH_COIN_FAILURE:
    case FETCH_COIN_BY_ID_FAILURE:
    case FETCH_COIN_DETAILS_FAILURE:
    case FETCH_TOP_50_COINS_FAILURE:
    case FETCH_TRADING_COINS_FAILURE:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};

export default coinReducer;

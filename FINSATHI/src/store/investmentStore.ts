import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Fund {
  code: string;
  name: string;
  currentPrice: number;
}

interface Holding {
  id: string;
  fundName: string;
  fundCode: string;
  units: string;
  buyPrice: string;
  currentPrice: string;
  currentValue: string;
  investedValue: string;
  gainPercent: string;
  gainAmount: string;
  sipActive: boolean;
  sipAmount: string;
}

interface Portfolio {
  totalValue: string;
  totalInvested: string;
  totalGain: string;
  totalGainPercent: string;
  holdings: Holding[];
  history: Array<{ date: string; value: string }>;
}

interface InvestmentState {
  portfolio: Portfolio | null;
  funds: Fund[];
  streak: number;
  roundupEnabled: boolean;
  loading: boolean;
  fetchPortfolio: () => Promise<void>;
  fetchFunds: () => Promise<void>;
  buyFund: (fundCode: string, amount: number) => Promise<{ success: boolean; message?: string }>;
  toggleRoundup: () => Promise<{ success: boolean; enabled?: boolean }>;
  fetchStreak: () => Promise<void>;
}

const useInvestmentStore = create<InvestmentState>((set, get) => ({
  portfolio: null,
  funds: [],
  streak: 0,
  roundupEnabled: false,
  loading: false,

  fetchPortfolio: async () => {
    try {
      set({ loading: true });
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/invest/portfolio`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ portfolio: response.data.portfolio, loading: false });
    } catch (error) {
      console.error('Failed to fetch portfolio:', error);
      set({ loading: false });
    }
  },

  fetchFunds: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/invest/funds`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ funds: response.data.funds });
    } catch (error) {
      console.error('Failed to fetch funds:', error);
    }
  },

  buyFund: async (fundCode: string, amount: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/invest/buy`, 
        { fundCode, amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      get().fetchPortfolio();
      return { success: true };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Investment failed' };
    }
  },

  toggleRoundup: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/invest/roundup/toggle`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      set({ roundupEnabled: response.data.roundupEnabled });
      return { success: true, enabled: response.data.roundupEnabled };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Failed to toggle roundup' };
    }
  },

  fetchStreak: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/invest/streak`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ streak: response.data.streak });
    } catch (error) {
      console.error('Failed to fetch streak:', error);
    }
  }
}));

export default useInvestmentStore;

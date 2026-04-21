import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  category: string;
  description: string;
  counterparty?: {
    name: string;
    upiId: string;
  };
  note?: string;
  status: string;
  transactionDate: string;
  createdAt: string;
}

interface WalletState {
  balance: number;
  upiId: string;
  transactions: Transaction[];
  loading: boolean;
  fetchBalance: () => Promise<void>;
  fetchTransactions: (page?: number, type?: string) => Promise<void>;
  sendMoney: (upiId: string, amount: number, note: string, category: string) => Promise<{ success: boolean; message?: string }>;
  addMoney: (amount: number) => Promise<{ success: boolean; message?: string }>;
}

const useWalletStore = create<WalletState>((set, get) => ({
  balance: 0,
  upiId: '',
  transactions: [],
  loading: false,

  fetchBalance: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/wallet/balance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ balance: response.data.balance, upiId: response.data.upiId });
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  },

  fetchTransactions: async (page = 1, type = 'all') => {
    try {
      set({ loading: true });
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/wallet/transactions?page=${page}&limit=20&type=${type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ transactions: response.data.transactions, loading: false });
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      set({ loading: false });
    }
  },

  sendMoney: async (upiId: string, amount: number, note: string, category: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/wallet/send`, 
        { upiId, amount, note, category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      set({ balance: response.data.newBalance });
      get().fetchTransactions();
      return { success: true };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Payment failed' };
    }
  },

  addMoney: async (amount: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/wallet/add-money`, 
        { amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      set({ balance: response.data.newBalance });
      get().fetchTransactions();
      return { success: true };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Failed to add money' };
    }
  }
}));

export default useWalletStore;

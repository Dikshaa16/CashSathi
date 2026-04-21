import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface ScoreBreakdown {
  paymentHistory: { score: number; weight: number };
  investmentBehavior: { score: number; weight: number };
  loanRepayment: { score: number; weight: number };
  savingsConsistency: { score: number; weight: number };
  accountAge: { score: number; weight: number };
}

interface ScoreData {
  score: number;
  breakdown: ScoreBreakdown;
  tips: string[];
  lastUpdated: string;
}

interface ScoreState {
  scoreData: ScoreData | null;
  loading: boolean;
  fetchScore: () => Promise<void>;
  refreshScore: () => Promise<void>;
}

const useScoreStore = create<ScoreState>((set) => ({
  scoreData: null,
  loading: false,

  fetchScore: async () => {
    try {
      set({ loading: true });
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/score/breakdown`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ scoreData: response.data, loading: false });
    } catch (error) {
      console.error('Failed to fetch score:', error);
      set({ loading: false });
    }
  },

  refreshScore: async () => {
    try {
      set({ loading: true });
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/score/refresh`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      set({ scoreData: response.data, loading: false });
    } catch (error) {
      console.error('Failed to refresh score:', error);
      set({ loading: false });
    }
  }
}));

export default useScoreStore;

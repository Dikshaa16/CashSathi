import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  reward: number;
  unlocked: boolean;
  unlockedAt?: string;
}

interface GamificationStats {
  totalRewards: number;
  investmentStreak: number;
  achievementsUnlocked: number;
  totalAchievements: number;
}

interface GamificationState {
  achievements: Achievement[];
  stats: GamificationStats | null;
  loading: boolean;
  fetchAchievements: () => Promise<void>;
  fetchStats: () => Promise<void>;
}

const useGamificationStore = create<GamificationState>((set) => ({
  achievements: [],
  stats: null,
  loading: false,

  fetchAchievements: async () => {
    try {
      set({ loading: true });
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/gamification/achievements`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ achievements: response.data.achievements, loading: false });
    } catch (error) {
      console.error('Failed to fetch achievements:', error);
      set({ loading: false });
    }
  },

  fetchStats: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/gamification/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ stats: response.data });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  }
}));

export default useGamificationStore;

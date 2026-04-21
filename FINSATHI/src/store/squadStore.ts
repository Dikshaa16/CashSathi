import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Squad {
  id: string;
  name: string;
  targetAmount: string;
  currentAmount: string;
  deadline: string;
  status: string;
  members: Array<{
    userId: string;
    name: string;
    contribution: string;
  }>;
  createdAt: string;
}

interface SquadState {
  squads: Squad[];
  loading: boolean;
  fetchSquads: () => Promise<void>;
  createSquad: (name: string, targetAmount: number, deadline: string, members: string[]) => Promise<{ success: boolean; message?: string }>;
  contribute: (squadId: string, amount: number) => Promise<{ success: boolean; message?: string }>;
  getSquadDetails: (squadId: string) => Promise<Squad | null>;
}

const useSquadStore = create<SquadState>((set, get) => ({
  squads: [],
  loading: false,

  fetchSquads: async () => {
    try {
      set({ loading: true });
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/squad/my-squads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ squads: response.data.squads, loading: false });
    } catch (error) {
      console.error('Failed to fetch squads:', error);
      set({ loading: false });
    }
  },

  createSquad: async (name: string, targetAmount: number, deadline: string, members: string[]) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/squad/create`, 
        { name, targetAmount, deadline, members },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      get().fetchSquads();
      return { success: true };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Failed to create squad' };
    }
  },

  contribute: async (squadId: string, amount: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/squad/contribute`, 
        { squadId, amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      get().fetchSquads();
      return { success: true };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Failed to contribute' };
    }
  },

  getSquadDetails: async (squadId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/squad/${squadId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.squad;
    } catch (error) {
      console.error('Failed to fetch squad details:', error);
      return null;
    }
  }
}));

export default useSquadStore;

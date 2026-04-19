import axios from 'axios';

const liveStreamApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_LIVESTREAM_API_URL || 'https://football-live-stream-api.p.rapidapi.com',
  headers: {
    'x-rapidapi-key': process.env.NEXT_PUBLIC_LIVESTREAM_API_KEY,
    'x-rapidapi-host': process.env.NEXT_PUBLIC_LIVESTREAM_API_HOST || 'football-live-stream-api.p.rapidapi.com',
    'Content-Type': 'application/json'
  }
});

// Fetch raw streaming URL
export const fetchStreamLink = async (matchSlug: string) => {
  try {
    const response = await liveStreamApi.get(`/link/${matchSlug}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching stream link from API:', error);
    throw error;
  }
};

export default liveStreamApi;

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

export const fetchMatches = async () => {
  const response = await fetch(`${API_BASE_URL}/matches`);
  if (!response.ok) throw new Error('Failed to fetch matches');
  const data = await response.json();
  return data.matches || [];
};

export const fetchTeams = async () => {
  const response = await fetch(`${API_BASE_URL}/teams`);
  if (!response.ok) throw new Error('Failed to fetch teams');
  const data = await response.json();
  return data.teams || [];
};

export const fetchVenues = async () => {
  const response = await fetch(`${API_BASE_URL}/venues`);
  if (!response.ok) throw new Error('Failed to fetch venues');
  const data = await response.json();
  return data.venues || [];
};

export const fetchMatchDetail = async (matchId) => {
  const response = await fetch(`${API_BASE_URL}/match/${matchId}`);
  if (!response.ok) throw new Error('Failed to fetch match details');
  return await response.json();
};

export const fetchPrediction = async (matchId) => {
  const response = await fetch(`${API_BASE_URL}/predict?match_id=${matchId}`);
  if (!response.ok) {
    if (response.status === 503) {
      throw new Error('Gemini AI engine is currently busy. Please retry in a moment.');
    }
    throw new Error('Prediction failed to load. Check that the backend server is running.');
  }
  return await response.json();
};

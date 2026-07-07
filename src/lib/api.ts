const API_BASE_URL = 'http://localhost:5000/api';

export interface BookingPayload {
  name: string;
  email: string;
  organization: string;
  message?: string;
}

export interface AuthPayload {
  email: string;
  password?: string;
  fullName?: string;
}

class ApiService {
  async bookDemo(payload: BookingPayload) {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to submit demo booking request.');
    }
    return data;
  }

  async subscribeNewsletter(email: string) {
    const response = await fetch(`${API_BASE_URL}/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to subscribe to updates.');
    }
    return data;
  }

  async signUp(payload: AuthPayload) {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Auth sign up failed.');
    }
    return data;
  }

  async login(payload: AuthPayload) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Auth login failed.');
    }
    return data;
  }
}

export const api = new ApiService();

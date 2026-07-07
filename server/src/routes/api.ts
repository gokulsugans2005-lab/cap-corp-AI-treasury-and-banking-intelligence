import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';

const router = Router();

// Email verification helper
const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// 1. Post Demo Booking Request
router.post('/bookings', async (req: Request, res: Response) => {
  try {
    const { name, email, organization, message } = req.body;

    const trimmedName = name?.trim();
    const trimmedEmail = email?.trim();
    const trimmedOrg = organization?.trim();
    const trimmedMsg = message?.trim();

    if (!trimmedName || !trimmedEmail || !trimmedOrg) {
      return res.status(400).json({ error: 'Name, email, and organization are required.' });
    }

    if (!isValidEmail(trimmedEmail)) {
      return res.status(400).json({ error: 'Please supply a valid email address.' });
    }

    const { data, error } = await supabase
      .from('demo_bookings')
      .insert([{ 
        name: trimmedName, 
        email: trimmedEmail, 
        organization: trimmedOrg, 
        message: trimmedMsg 
      }])
      .select();

    if (error) {
      throw error;
    }

    return res.status(201).json({ message: 'Booking request saved successfully.', data });
  } catch (err: any) {
    console.error('Error inserting booking request:', err.message);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// 2. Post Newsletter Subscriber
router.post('/subscribe', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const trimmedEmail = email?.trim();

    if (!trimmedEmail) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    if (!isValidEmail(trimmedEmail)) {
      return res.status(400).json({ error: 'Please supply a valid email address.' });
    }

    const { data, error } = await supabase
      .from('subscribers')
      .insert([{ email: trimmedEmail }])
      .select();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'This email is already subscribed!' });
      }
      throw error;
    }

    return res.status(201).json({ message: 'Subscribed successfully.', data });
  } catch (err: any) {
    console.error('Error inserting subscriber email:', err.message);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// 3. Post Auth Sign Up
router.post('/auth/signup', async (req: Request, res: Response) => {
  try {
    const { email, password, fullName } = req.body;

    const trimmedEmail = email?.trim();
    const trimmedName = fullName?.trim();

    if (!trimmedEmail || !password || !trimmedName) {
      return res.status(400).json({ error: 'Email, password, and full name are required.' });
    }

    if (!isValidEmail(trimmedEmail)) {
      return res.status(400).json({ error: 'Please supply a valid email address.' });
    }

    if (password.length < 8 || !/\d/.test(password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long and contain at least one number.' });
    }

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
        },
      },
    });

    if (error) throw error;

    return res.status(201).json({ message: 'User signed up successfully.', session: data.session, user: data.user });
  } catch (err: any) {
    console.error('Error in auth sign up:', err.message);
    return res.status(400).json({ error: err.message || 'Internal Server Error' });
  }
});

// 4. Post Auth Sign In
router.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const trimmedEmail = email?.trim();

    if (!trimmedEmail || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) throw error;

    return res.status(200).json({ message: 'User logged in successfully.', session: data.session, user: data.user });
  } catch (err: any) {
    console.error('Error in auth login:', err.message);
    return res.status(400).json({ error: err.message || 'Internal Server Error' });
  }
});

export default router;

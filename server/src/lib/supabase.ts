import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

// A helper check to see if the URL/Key are placeholders or empty
const isPlaceholder = (val: string) => {
  return !val || val.includes('placeholder') || val.includes('your-project') || val.includes('your-supabase');
};

const useMockDb = isPlaceholder(supabaseUrl) || isPlaceholder(supabaseAnonKey);

let supabaseClient: any;

if (useMockDb) {
  console.warn('⚠️  Supabase URL/Key is missing or placeholder. Running in Mock Database Fallback Mode!');
  
  const DB_PATH = path.resolve(process.cwd(), 'mock_db.json');
  
  // Initialize mock DB file if not exists
  const initDb = () => {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify({
        demo_bookings: [],
        subscribers: [],
        users: []
      }, null, 2));
    }
  };

  const readDb = () => {
    initDb();
    try {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    } catch (e) {
      return { demo_bookings: [], subscribers: [], users: [] };
    }
  };

  const writeDb = (data: any) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  };

  class MockSupabaseClient {
    auth = {
      signUp: async ({ email, password, options }: any) => {
        const db = readDb();
        const trimmedEmail = email.toLowerCase().trim();
        
        // Check if user already exists
        const userExists = db.users.some((u: any) => u.email === trimmedEmail);
        if (userExists) {
          return {
            data: { user: null, session: null },
            error: { message: 'User already exists!' }
          };
        }

        const newUser = {
          id: 'mock-user-' + Math.random().toString(36).substr(2, 9),
          email: trimmedEmail,
          password: password, // Store password plain text for mock db
          user_metadata: {
            full_name: options?.data?.full_name || 'Mock User'
          }
        };

        db.users.push(newUser);
        writeDb(db);

        return {
          data: {
            user: { id: newUser.id, email: newUser.email, user_metadata: newUser.user_metadata },
            session: {
              access_token: 'mock-token-' + Math.random().toString(36).substr(2, 9),
              user: { id: newUser.id, email: newUser.email, user_metadata: newUser.user_metadata }
            }
          },
          error: null
        };
      },
      signInWithPassword: async ({ email, password }: any) => {
        const db = readDb();
        const trimmedEmail = email.toLowerCase().trim();
        
        // Handle pre-configured demo user
        if (trimmedEmail === 'demo@capcorpaity.com' && password === 'password123') {
          return {
            data: {
              user: {
                id: 'mock-demo-id',
                email: 'demo@capcorpaity.com',
                user_metadata: { full_name: 'Demo Workspace Member' }
              },
              session: {
                access_token: 'mock-demo-token',
                user: {
                  id: 'mock-demo-id',
                  email: 'demo@capcorpaity.com',
                  user_metadata: { full_name: 'Demo Workspace Member' }
                }
              }
            },
            error: null
          };
        }

        const user = db.users.find((u: any) => u.email === trimmedEmail && u.password === password);
        if (!user) {
          return {
            data: { user: null, session: null },
            error: { message: 'Invalid login credentials' }
          };
        }

        return {
          data: {
            user: { id: user.id, email: user.email, user_metadata: user.user_metadata },
            session: {
              access_token: 'mock-token-' + Math.random().toString(36).substr(2, 9),
              user: { id: user.id, email: user.email, user_metadata: user.user_metadata }
            }
          },
          error: null
        };
      }
    };

    from(table: string) {
      return {
        insert: (rows: any[]) => {
          return {
            select: () => {
              const db = readDb();
              if (!db[table]) {
                db[table] = [];
              }
              
              // Simulate unique constraint for subscribers
              if (table === 'subscribers') {
                for (const row of rows) {
                  const alreadySubscribed = db.subscribers.some((s: any) => s.email.toLowerCase() === row.email.toLowerCase());
                  if (alreadySubscribed) {
                    return {
                      data: null,
                      error: { code: '23505', message: 'Unique constraint violation' }
                    };
                  }
                }
              }

              const newRows = rows.map(r => ({
                id: Math.floor(Math.random() * 1000000),
                created_at: new Date().toISOString(),
                ...r
              }));

              db[table].push(...newRows);
              writeDb(db);

              return {
                data: newRows,
                error: null
              };
            }
          };
        }
      };
    }
  }

  supabaseClient = new MockSupabaseClient();
} else {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseClient;

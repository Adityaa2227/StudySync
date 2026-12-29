import { useState } from 'react';
import { login, REGISTERABLE_USERNAMES, register } from '../data/auth';
import { ApiError } from '../data/apiClient';
import { PEOPLE } from '../data/people';
import type { AuthUser, PersonId } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';
import { BookLogo } from './icons/BookLogo';

interface AuthScreenProps {
  onAuthed: (user: AuthUser) => void;
}

export function AuthScreen({ onAuthed }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState<PersonId>('aditya');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user = mode === 'login' ? await login(username, password) : await register(username, password);
      onAuthed(user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#ece7fb] via-[#e2ecfb] to-[#fbe6f4] px-4">
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <div className="flex items-center justify-center gap-2.5">
          <BookLogo size={28} />
          <div className="text-center">
            <p className="font-heading text-xl font-bold text-navy">StudySync</p>
            <p className="text-xs tracking-wide text-navy/50">Plan · Study · Grow</p>
          </div>
        </div>

        <div className="mt-6 flex rounded-full bg-navy/5 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
              mode === 'login' ? 'bg-navy text-white shadow' : 'text-navy/50'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
              mode === 'signup' ? 'bg-navy text-white shadow' : 'text-navy/50'
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy/50">Who are you?</p>
            <div className="flex justify-between gap-2">
              {REGISTERABLE_USERNAMES.map((id) => {
                const person = PEOPLE.find((p) => p.id === id)!;
                const selected = username === id;
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setUsername(id)}
                    className="flex flex-1 flex-col items-center gap-1.5 rounded-xl p-2 transition"
                    style={{
                      backgroundColor: selected ? `${person.color}1a` : 'transparent',
                      boxShadow: selected ? `0 0 0 2px ${person.color}` : undefined,
                    }}
                  >
                    <Avatar person={person} size={40} />
                    <span className="text-xs font-medium text-navy/70">{person.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-navy/70">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40"
              style={{ fontSize: 16 }}
              placeholder="At least 8 characters"
            />
          </label>

          {mode === 'signup' && (
            <label className="flex flex-col gap-1.5 text-sm font-medium text-navy/70">
              Confirm password
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40"
                style={{ fontSize: 16 }}
              />
            </label>
          )}

          {error && <p className="text-sm font-medium text-priyanka">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 rounded-xl bg-navy py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>

          {mode === 'signup' && (
            <p className="text-center text-xs text-navy/40">
              If sign-up isn't available yet, ask whoever set up the account to log you in instead.
            </p>
          )}
        </form>
      </Card>
    </div>
  );
}

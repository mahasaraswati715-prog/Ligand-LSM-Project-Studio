import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Notice } from '../../components/UI';

export default function AuthForm({ register = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const update = event =>
    setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const user = await signIn(register ? 'register' : 'login', form);
      navigate(user.role === 'admin' ? '/admin' : '/user', { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <aside className="auth-art">
        <div className="eyebrow">LIGAND / PROJECT STUDIO</div>
        <div className="auth-symbol">✳</div>
        <h2>
          A little curiosity.
          <br />
          A lot of possibility.
        </h2>
        <p>Your project journey, all in one place.</p>
      </aside>

      <section className="auth-form">
        <div className="eyebrow">{register ? 'CREATE ACCOUNT' : 'WELCOME BACK'}</div>
        
        <h1>{register ? 'Start your journey.' : 'Good to see you.'}</h1>
        
        <p>
          {register
            ? 'Create your student account. An administrator must assign your batch.'
            : 'Sign in to your academic workspace.'}
        </p>

        <Notice error={error} />

        <form onSubmit={submit} className="stack">
          {register && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={update}
                required
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={update}
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={update}
              required
              minLength={register ? 8 : undefined}
              maxLength={72}
              autoComplete={register ? 'new-password' : 'current-password'}
            />
          </label>

          <button className="btn primary" disabled={busy}>
            {busy
              ? 'Please wait…'
              : register
              ? 'Create account →'
              : 'Sign in →'}
          </button>
        </form>

        <p>
          {register ? 'Already have an account?' : 'New here?'}{' '}
          <Link to={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}


import React from 'react';
import AuthForm from './AuthForm';

export default function Login() {
  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-header">
          <h1>Welcome Back</h1>
          <p>Login to your account and continue your journey.</p>
        </div>

        <AuthForm />

        <div className="login-footer">
          <p>Secure Student Project Management System</p>
        </div>

      </div>
    </div>
  );
}

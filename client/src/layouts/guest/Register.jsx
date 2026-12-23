
import React from 'react';
import AuthForm from './AuthForm';

export default function Register() {
  return (
    <div style={styles.registerPage}>
      <style>
        {`
          .register-form form {
            width: 100%;
            max-width: 450px;
            padding: 30px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 5px 25px rgba(0,0,0,0.08);
            box-sizing: border-box;
          }

          .register-form input {
            width: 100%;
            padding: 12px;
            margin: 8px 0 15px;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            box-sizing: border-box;
            font-size: 15px;
          }

          .register-form input:focus {
            outline: none;
            border-color: #2563eb;
          }

          .register-form button {
            width: 100%;
            padding: 12px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
          }

          .register-form button:hover {
            background: #1d4ed8;
          }
        `}
      </style>

      <div className="register-form">
        <AuthForm register />
      </div>
    </div>
  );
}

const styles = {
  registerPage: {
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '30px 15px',
    background: '#f1f5f9',
    boxSizing: 'border-box'
  }
};

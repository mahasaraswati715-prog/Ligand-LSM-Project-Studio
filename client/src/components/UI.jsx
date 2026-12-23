
import React, { useState, useEffect, useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

// 1. Brand Component
export function Brand() {
    return (
        <Link className="brand" to="/">
            <span className="logo">
                L<span>✦</span>
            </span>
            <span>
                ligand
                <span className="brand-sub">PROJECT STUDIO</span>
            </span>
        </Link>
    );
}

// 2. Status Component
export function Status({ value }) {
    const statusClass = String(value || 'unknown')
        .toLowerCase()
        .replaceAll(' ', '-');

    return (
        <span className={`status ${statusClass}`}>
            <i />
            {value || 'Unknown'}
        </span>
    );
}

// 3. Notice Component
export function Notice({ error, success }) {
    return (
        <>
            {error && (
                <div role="alert" className="notice error">
                    {error}
                </div>
            )}

            {success && (
                <div role="status" className="notice success">
                    {success}
                </div>
            )}
        </>
    );
}

// 4. Heading Component
export function Heading({
    tag,
    title,
    description,
    children
}) {
    return (
        <div className="heading">
            <div>
                <div className="eyebrow">{tag}</div>
                <h1>{title}</h1>
                <p>{description}</p>
            </div>

            {children}
        </div>
    );
}

// 5. Empty Component
export function Empty({
    text = 'Nothing to show yet.'
}) {
    return (
        <div className="empty">
            <span>◇</span>
            <p>{text}</p>
        </div>
    );
}

// 6. Custom Data Loading Hook
export function useLoad(path) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const reload = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api(path);
            setData(response);
        } catch (error) {
            setError(error.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }, [path]);

    useEffect(() => {
        reload();
    }, [reload]);

    return {
        data,
        error,
        loading,
        reload
    };
}

// 7. Loading Component
export function Load({ state, children }) {
    return (
        <>
            <Notice error={state.error} />

            {state.loading ? (
                <p className="loading">
                    Loading workspace…
                </p>
            ) : state.data !== null ? (
                children(state.data)
            ) : (
                <button
                    className="btn secondary"
                    onClick={state.reload}
                >
                    Retry
                </button>
            )}
        </>
    );
}

// 8. Navigation Component
export function Nav({ items }) {
    return (
        <>
            {items.map(([to, text, symbol]) => (
                <NavLink
                    end
                    to={to}
                    key={to}
                >
                    <span>{symbol}</span>
                    {text}
                </NavLink>
            ))}
        </>
    );
}

// 9. Account Component
export function Account() {
    const { user, logout } = useAuth();

    return (
        <div className="account">
            <span className="avatar">
                {user?.name?.[0]?.toUpperCase() || 'L'}
            </span>

            <span className="account-name">
                {user?.name}
                <small>{user?.role}</small>
            </span>

            <button
                className="text-button"
                onClick={logout}
            >
                Sign out
            </button>
        </div>
    );
}

// 10. Table Component
export function Table({ headers, rows }) {
    return rows.length ? (
        <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        {headers.map((header) => (
                            <th key={header}>
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.map((row, index) => (
                        <tr key={index}>
                            {row.map((cell, cellIndex) => (
                                <td key={cellIndex}>
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    ) : (
        <Empty />
    );
}

// 11. Date Formatting Function
export const date = (value) => {
    return value
        ? new Date(value).toLocaleString()
        : '—';
};

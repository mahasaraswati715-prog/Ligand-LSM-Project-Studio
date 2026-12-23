import React from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { Brand } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export default function GuestLayout() {
    const { user } = useAuth();

    return (
        <>
            <header className="guest-nav">
                <Brand />
                <nav>
                    <NavLink to="/" end>Home</NavLink>
                    <NavLink to="/about">About</NavLink>
                </nav>
                <div className="nav-actions">
                    {user ? (
                        <Link className="btn primary" to={user.role === 'admin' ? '/admin' : '/user'}>
                            Workspace →
                        </Link>
                    ) : (
                        <>
                            <Link className="btn ghost" to="/login">Sign in</Link>
                            <Link className="btn primary" to="/register">Get started ↗</Link>
                        </>
                    )}
                </div>
            </header>
            <Outlet />
            <footer>
                <Brand />
                <span>Academic project discovery · Ligand Software Solutions</span>
                <Link to="/about">About the platform</Link>
            </footer>
        </>
    );
}

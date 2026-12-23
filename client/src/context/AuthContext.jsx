
import React, {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import { api } from '../services/api';

// Create authentication context
const Context = createContext(null);

// Custom hook to access authentication
export const useAuth = () => useContext(Context);

// Authentication Provider
export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login when application starts
    useEffect(() => {

        const token = localStorage.getItem('ligand_token');

        if (!token) {
            setLoading(false);
            return;
        }

        api('/auth/me')
            .then((data) => {
                setUser(data.user);
            })
            .catch(() => {
                localStorage.removeItem('ligand_token');
                setUser(null);
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    // Login and Register Function
    async function signIn(mode, body) {

        try {
            const data = await api('/auth/' + mode, {
                method: 'POST',
                body
            });

            // Save JWT token
            localStorage.setItem('ligand_token', data.token);

            // Store logged-in user
            setUser(data.user);

            return data.user;

        } catch (error) {
            throw error;
        }
    }

    // Logout Function
    function logout() {

        localStorage.removeItem('ligand_token');

        setUser(null);
    }

    // Share authentication data
    return (
        <Context.Provider
            value={{
                user,
                loading,
                signIn,
                logout
            }}
        >
            {children}
        </Context.Provider>
    );
}

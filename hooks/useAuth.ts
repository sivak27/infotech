import { useState, useEffect } from 'react';
import { User, PasswordResetToken } from '../types';

// In a real app, this would be a secure backend. For this example, we use localStorage.
const USERS_KEY = 'infoclear_users';
const CURRENT_USER_KEY = 'infoclear_current_user';
const RESET_TOKENS_KEY = 'infoclear_reset_tokens';

export const useAuth = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem(CURRENT_USER_KEY);
            if (storedUser) {
                setCurrentUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error("Failed to parse user from localStorage", error);
            localStorage.removeItem(CURRENT_USER_KEY);
        }
    }, []);

    // User Management
    const getUsers = (): User[] => {
        try {
            const users = localStorage.getItem(USERS_KEY);
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error("Failed to parse users from localStorage", error);
            return [];
        }
    };

    const saveUsers = (users: User[]) => {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    };

    // Token Management
    const getResetTokens = (): PasswordResetToken[] => {
        try {
            const tokens = localStorage.getItem(RESET_TOKENS_KEY);
            return tokens ? JSON.parse(tokens) : [];
        } catch (error) {
            console.error("Failed to parse reset tokens from localStorage", error);
            return [];
        }
    };

    const saveResetTokens = (tokens: PasswordResetToken[]) => {
        localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(tokens));
    };
    
    const login = async (email: string, password: string): Promise<void> => {
        const users = getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

        if (user) {
            const { password: userPassword, ...userToStore } = user;
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToStore));
            setCurrentUser(userToStore);
        } else {
            throw new Error("Invalid email or password.");
        }
    };

    const validatePassword = (password: string) => {
        const passwordErrors = [];
        if (password.length < 8) {
            passwordErrors.push("be at least 8 characters long");
        }
        if (!/\d/.test(password)) {
            passwordErrors.push("contain at least one number");
        }
        if (!/[a-zA-Z]/.test(password)) {
            passwordErrors.push("contain at least one letter");
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            passwordErrors.push("contain at least one special character");
        }
        if (passwordErrors.length > 0) {
            throw new Error(`Password must ${passwordErrors.join(', ')}.`);
        }
    }

    const signUp = async (username: string, email: string, password: string): Promise<void> => {
        const users = getUsers();
        if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
            throw new Error("Username already exists.");
        }
        if (users.some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error("An account with this email already exists.");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error("Please enter a valid email address.");
        }

        validatePassword(password);

        const newUser: User = {
            id: new Date().toISOString(),
            username,
            email,
            password, // NOTE: Storing plain text passwords is a major security risk. This is for demo purposes only.
        };

        const updatedUsers = [...users, newUser];
        saveUsers(updatedUsers);

        // Automatically log in after sign up
        const { password: newUserPassword, ...userToStore } = newUser;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToStore));
        setCurrentUser(userToStore);
    };
    
    const requestPasswordReset = async (email: string): Promise<void> => {
        const users = getUsers();
        const userExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
        if (!userExists) {
            // To prevent user enumeration, we don't reveal if the email exists.
            // In a real app, you'd just pretend to send the email either way.
            console.warn(`Password reset requested for non-existent email: ${email}`);
            return;
        }

        const token = crypto.randomUUID();
        const expires = Date.now() + 1000 * 60 * 60; // Token expires in 1 hour
        
        const newResetToken: PasswordResetToken = { email, token, expires };
        const tokens = getResetTokens();
        // Remove any old tokens for this user
        const otherTokens = tokens.filter(t => t.email.toLowerCase() !== email.toLowerCase());
        saveResetTokens([...otherTokens, newResetToken]);
        
        const resetLink = `${window.location.origin}${window.location.pathname}?reset_token=${token}`;

        console.log('--- PASSWORD RESET ---');
        console.log('In a real app, this link would be emailed to the user:');
        console.log(resetLink);
        alert(`Password reset link "sent" to ${email}.\n\nFor this demo, copy this link and open it in a new tab:\n\n${resetLink}`);
    };

    const resetPassword = async (token: string, newPassword: string): Promise<void> => {
        const tokens = getResetTokens();
        const tokenData = tokens.find(t => t.token === token);
        
        if (!tokenData || tokenData.expires < Date.now()) {
            throw new Error("Invalid or expired password reset token. Please request a new one.");
        }

        validatePassword(newPassword);

        const users = getUsers();
        const userIndex = users.findIndex(u => u.email.toLowerCase() === tokenData.email.toLowerCase());

        if (userIndex === -1) {
             throw new Error("Could not find a user account associated with this token.");
        }

        users[userIndex].password = newPassword;
        saveUsers(users);

        // Invalidate the token
        const updatedTokens = tokens.filter(t => t.token !== token);
        saveResetTokens(updatedTokens);

        // Log the user in with the new password
        const user = users[userIndex];
        const { password, ...userToStore } = user;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToStore));
        setCurrentUser(userToStore);
    };

    const logout = () => {
        localStorage.removeItem(CURRENT_USER_KEY);
        setCurrentUser(null);
    };

    return { currentUser, login, signUp, logout, requestPasswordReset, resetPassword };
};
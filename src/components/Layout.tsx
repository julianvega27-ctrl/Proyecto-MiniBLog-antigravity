import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black transition-colors flex flex-col">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
                <Outlet />
            </main>
            <footer className="bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800 py-6 mt-12 transition-colors">
                <div className="container mx-auto px-4 text-center text-gray-500 dark:text-gray-400 text-sm">
                    &copy; {new Date().getFullYear()} MiniBlog. Built with React & Supabase.
                </div>
            </footer>
        </div>
    );
}

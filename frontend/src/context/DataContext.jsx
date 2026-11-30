import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { datesAPI } from '../services/api';

const DataContext = createContext();

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within DataProvider');
    }
    return context;
};

export const DataProvider = ({ children }) => {
    const [dates, setDates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastFetch, setLastFetch] = useState(null);

    const fetchDates = useCallback(async (force = false) => {
        const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
        if (!force && lastFetch && Date.now() - lastFetch < CACHE_DURATION && dates.length > 0) {
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const response = await datesAPI.getAll();
            setDates(response.data);
            setLastFetch(Date.now());
        } catch (err) {
            console.error('Error fetching dates:', err);
            setError('Failed to load dates');
        } finally {
            setLoading(false);
        }
    }, [lastFetch, dates.length]);

    // Preload data on mount (after initial render)
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchDates();
        }, 100);

        return () => clearTimeout(timer);
    }, []);

    const syncDates = useCallback((nextDates) => {
        setDates(nextDates);
        setLastFetch(Date.now());
    }, []);

    const value = {
        dates,
        loading,
        error,
        fetchDates,
        refreshDates: () => fetchDates(true),
        syncDates
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};

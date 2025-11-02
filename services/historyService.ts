import type { HistoryEntry } from '../types';

const HISTORY_KEY = 'culinaryAiHistory';

/**
 * Retrieves the cooking history from localStorage and sorts it by most recent date.
 * @returns An array of HistoryEntry objects.
 */
export function getHistory(): HistoryEntry[] {
    try {
        const storedHistory = localStorage.getItem(HISTORY_KEY);
        if (!storedHistory) return [];
        const history = JSON.parse(storedHistory) as HistoryEntry[];
        return history.sort((a, b) => new Date(b.dateCooked).getTime() - new Date(a.dateCooked).getTime());
    } catch (error) {
        console.error("Failed to parse history from localStorage", error);
        return [];
    }
}

/**
 * Saves the entire history array to localStorage.
 * @param history The array of HistoryEntry objects to save.
 */
function saveHistory(history: HistoryEntry[]): void {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
        console.error("Failed to save history to localStorage", error);
    }
}

/**
 * Adds a new recipe to the history.
 * @param item An object containing the recipe details, excluding id and dateCooked.
 * @returns The newly created HistoryEntry.
 */
export function addHistory(item: Omit<HistoryEntry, 'id' | 'dateCooked'>): HistoryEntry {
    const history = getHistory();
    const newEntry: HistoryEntry = {
        ...item,
        id: `${item.recipeName.replace(/\s+/g, '-')}-${Date.now()}`,
        dateCooked: new Date().toISOString(),
    };
    const newHistory = [newEntry, ...history];
    saveHistory(newHistory);
    return newEntry;
}

/**
 * Updates an existing entry in the history (e.g., to add a rating or notes).
 * @param id The ID of the history entry to update.
 * @param updates A partial object of the fields to update.
 * @returns The full, updated, and sorted history array.
 */
export function updateHistory(id: string, updates: Partial<Omit<HistoryEntry, 'id'>>): HistoryEntry[] {
    const history = getHistory();
    const entryIndex = history.findIndex(e => e.id === id);
    if (entryIndex === -1) return history;

    history[entryIndex] = { ...history[entryIndex], ...updates };
    saveHistory(history);
    return getHistory(); // Return a fresh, sorted copy
}

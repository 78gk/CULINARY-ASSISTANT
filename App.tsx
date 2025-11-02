import React, { useState, useCallback, useEffect } from 'react';
import type { RecipeSuggestion, FullRecipe, HistoryEntry } from './types';
import { ViewState } from './types';
import { getRecipeSuggestions, getFullRecipe } from './services/geminiService';
import * as historyService from './services/historyService';
import IngredientInput from './components/IngredientInput';
import RecipeSuggestions from './components/RecipeSuggestions';
import CookingAssistant from './components/CookingAssistant';
import LoadingSpinner from './components/LoadingSpinner';
import KitchenJournal from './components/KitchenJournal';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.INPUT);
  const [ingredients, setIngredients] = useState<string>('');
  const [suggestedRecipes, setSuggestedRecipes] = useState<RecipeSuggestion[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<FullRecipe | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHistory(historyService.getHistory());
  }, []);

  const fetchAndShowRecipe = useCallback(async (recipeName: string, ingredientsForRecipe: string) => {
    setError(null);
    setIsLoading(true);
    setLoadingMessage('Whipping up your cooking guide...');
    try {
      const fullRecipe = await getFullRecipe(recipeName, ingredientsForRecipe);
      setSelectedRecipe(fullRecipe);
      setView(ViewState.ASSISTANT);
    } catch (err) {
      console.error(err);
      setError('Sorry, I couldn\'t generate the cooking guide. Please select another recipe.');
      setView(ViewState.SUGGESTIONS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleFindRecipes = useCallback(async (ingredientsText: string) => {
    if (!ingredientsText.trim()) {
      setError('Please enter some ingredients.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setLoadingMessage('Thinking of delicious recipes...');
    setIngredients(ingredientsText);

    try {
      const suggestions = await getRecipeSuggestions(ingredientsText);
      setSuggestedRecipes(suggestions);
      setView(ViewState.SUGGESTIONS);
    } catch (err) {
      console.error(err);
      setError('Sorry, I couldn\'t come up with recipes. Please try again.');
      setView(ViewState.INPUT);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSelectRecipe = useCallback(async (recipeName: string) => {
    const newEntry = historyService.addHistory({ recipeName, originalIngredients: ingredients, rating: 0, notes: '' });
    setHistory(prev => [newEntry, ...prev].sort((a, b) => new Date(b.dateCooked).getTime() - new Date(a.dateCooked).getTime()));
    await fetchAndShowRecipe(recipeName, ingredients);
  }, [ingredients, fetchAndShowRecipe]);

  const handleRecook = useCallback(async (entry: HistoryEntry) => {
    setIngredients(entry.originalIngredients);
    await fetchAndShowRecipe(entry.recipeName, entry.originalIngredients);
  }, [fetchAndShowRecipe]);

  const handleUpdateHistory = (id: string, updates: Partial<HistoryEntry>) => {
    const updatedHistory = historyService.updateHistory(id, updates);
    setHistory(updatedHistory);
  };
  
  const handleStartOver = () => {
    setIngredients('');
    setSuggestedRecipes([]);
    setSelectedRecipe(null);
    setView(ViewState.INPUT);
    setError(null);
  };

  const renderContent = () => {
    if (isLoading) {
      return <LoadingSpinner message={loadingMessage} />;
    }

    switch (view) {
      case ViewState.INPUT:
        return <IngredientInput onFindRecipes={handleFindRecipes} error={error} />;
      case ViewState.SUGGESTIONS:
        return (
          <RecipeSuggestions
            recipes={suggestedRecipes}
            onSelectRecipe={handleSelectRecipe}
          />
        );
      case ViewState.ASSISTANT:
        return selectedRecipe ? <CookingAssistant recipe={selectedRecipe} /> : null;
      case ViewState.KITCHEN_JOURNAL:
        return <KitchenJournal history={history} onRecook={handleRecook} onUpdate={handleUpdateHistory} />;
      default:
        setView(ViewState.INPUT);
        return <IngredientInput onFindRecipes={handleFindRecipes} />;
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 md:px-8 md:py-5 flex justify-between items-center">
          <h1 onClick={handleStartOver} className="text-2xl md:text-3xl font-bold text-[#D95D00] font-['Poppins'] cursor-pointer">
            Culinary AI
          </h1>
          <div className="flex items-center gap-2 md:gap-4">
            {view !== ViewState.INPUT && (
               <button
                  onClick={handleStartOver}
                  className="px-3 py-2 md:px-4 text-sm md:text-base bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-300 font-semibold"
                >
                  Start Over
                </button>
            )}
             <button
                onClick={() => setView(ViewState.KITCHEN_JOURNAL)}
                className="px-3 py-2 md:px-4 text-sm md:text-base bg-[#4A6B3F] text-white rounded-lg hover:bg-opacity-90 transition-colors duration-300 font-semibold shadow"
              >
                My Kitchen Journal
              </button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
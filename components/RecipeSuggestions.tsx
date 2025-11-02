import React from 'react';
import type { RecipeSuggestion } from '../types';

interface RecipeSuggestionsProps {
  recipes: RecipeSuggestion[];
  onSelectRecipe: (recipeName: string) => void;
}

const RecipeCard: React.FC<{ recipe: RecipeSuggestion, onSelect: () => void }> = ({ recipe, onSelect }) => (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 flex flex-col group">
        <div className="overflow-hidden">
            <img src={`https://picsum.photos/seed/${recipe.name}/400/200`} alt={recipe.name} className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500" />
        </div>
        <div className="p-6 flex flex-col flex-grow">
            <h3 className="text-xl font-bold text-gray-800 mb-2 font-['Poppins']">{recipe.name}</h3>
            <p className="text-gray-600 mb-4 flex-grow">{recipe.description}</p>
            <div className="flex items-center text-gray-500 mb-6">
                <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 10.586V6z" clipRule="evenodd" />
                </svg>
                <span className="ml-2 font-semibold">{recipe.totalTime}</span>
            </div>
            <button onClick={onSelect} className="w-full mt-auto py-2.5 px-4 bg-[#4A6B3F] text-white font-bold rounded-lg hover:bg-opacity-90 transition-colors duration-300 shadow">
                Make This!
            </button>
        </div>
    </div>
);


const RecipeSuggestions: React.FC<RecipeSuggestionsProps> = ({ recipes, onSelectRecipe }) => {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold mb-2 text-[#4A6B3F] font-['Poppins']">Here's What You Can Make</h2>
        <p className="text-lg text-gray-600">Select a recipe to get the step-by-step guide.</p>
      </div>
      {recipes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.name} recipe={recipe} onSelect={() => onSelectRecipe(recipe.name)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-white/60 rounded-lg">
            <p className="text-gray-600 text-lg">No recipes found. Try adding more ingredients!</p>
        </div>
      )}
    </div>
  );
};

export default RecipeSuggestions;
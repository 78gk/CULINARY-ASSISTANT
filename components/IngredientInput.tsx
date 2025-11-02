import React, { useState } from 'react';

interface IngredientInputProps {
  onFindRecipes: (ingredients: string) => void;
  error?: string | null;
}

const IngredientInput: React.FC<IngredientInputProps> = ({ onFindRecipes, error }) => {
  const [ingredients, setIngredients] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFindRecipes(ingredients);
  };

  return (
    <div className="max-w-2xl mx-auto text-center py-8">
      <h2 className="text-4xl font-bold mb-4 text-[#4A6B3F] font-['Poppins']">What's in your kitchen?</h2>
      <p className="text-lg mb-8 text-gray-600">
        List the ingredients you have, and I'll suggest some delicious recipes you can make right now.
      </p>
      <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg">
        <textarea
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="e.g., chicken breast, broccoli, garlic, olive oil, lemon"
          className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D95D00] focus:border-[#D95D00] transition-shadow duration-200 resize-none text-base bg-white"
          aria-label="Ingredients list"
        />
        {error && <p className="text-red-600 mt-2 text-left">{error}</p>}
        <button
          type="submit"
          className="mt-6 w-full py-3 px-6 bg-[#D95D00] text-white font-bold text-lg rounded-lg hover:bg-[#B34C00] transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1"
        >
          Find Recipes
        </button>
      </form>
    </div>
  );
};

export default IngredientInput;
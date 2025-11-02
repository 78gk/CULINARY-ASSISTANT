import React, { useState, useEffect, useRef } from 'react';
import type { HistoryEntry } from '../types';

interface KitchenJournalProps {
  history: HistoryEntry[];
  onRecook: (entry: HistoryEntry) => void;
  onUpdate: (id: string, updates: Partial<HistoryEntry>) => void;
}

const Star: React.FC<{ filled: boolean, onClick: () => void, onMouseEnter: () => void, onMouseLeave: () => void }> = ({ filled, onClick, onMouseEnter, onMouseLeave }) => (
    <svg 
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`w-6 h-6 cursor-pointer transition-colors ${filled ? 'text-[#FFD700]' : 'text-gray-300'}`}
      fill="currentColor" 
      viewBox="0 0 20 20"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const StarRating: React.FC<{ rating: number, onRate: (rating: number) => void }> = ({ rating, onRate }) => {
    const [hoverRating, setHoverRating] = useState(0);
    return (
        <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                    key={star}
                    filled={(hoverRating || rating) >= star}
                    onClick={() => onRate(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                />
            ))}
        </div>
    );
};

const HistoryCard: React.FC<{ entry: HistoryEntry, onRecook: () => void, onUpdate: (updates: Partial<HistoryEntry>) => void }> = ({ entry, onRecook, onUpdate }) => {
    const [notes, setNotes] = useState(entry.notes);
    const notesTimeoutRef = useRef<number | null>(null);

    const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setNotes(e.target.value);
        if (notesTimeoutRef.current) {
            clearTimeout(notesTimeoutRef.current);
        }
        notesTimeoutRef.current = window.setTimeout(() => {
            onUpdate({ notes: e.target.value });
        }, 750); // Debounce saving
    };

    const handleRatingChange = (newRating: number) => {
        onUpdate({ rating: newRating });
    };

    useEffect(() => {
        return () => {
            if (notesTimeoutRef.current) {
                clearTimeout(notesTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col md:flex-row gap-4 p-4">
            <img src={`https://picsum.photos/seed/${entry.recipeName}/200/200`} alt={entry.recipeName} className="w-full md:w-40 h-40 object-cover rounded-lg" />
            <div className="flex-grow flex flex-col">
                <h3 className="text-xl font-bold text-gray-800 font-['Poppins']">{entry.recipeName}</h3>
                <p className="text-sm text-gray-500 mb-2">Cooked on: {new Date(entry.dateCooked).toLocaleDateString()}</p>
                <div className="mb-2">
                    <StarRating rating={entry.rating} onRate={handleRatingChange} />
                </div>
                <textarea
                    value={notes}
                    onChange={handleNotesChange}
                    placeholder="Add a note (e.g., 'Great with rice!')"
                    className="w-full h-16 p-2 border border-gray-200 rounded-md text-sm resize-none flex-grow mb-3"
                />
                <button onClick={onRecook} className="w-full md:w-auto md:self-end mt-auto py-2 px-6 bg-[#D95D00] text-white font-bold rounded-lg hover:bg-[#B34C00] transition-colors duration-300 shadow">
                    Recook This!
                </button>
            </div>
        </div>
    );
};

const KitchenJournal: React.FC<KitchenJournalProps> = ({ history, onRecook, onUpdate }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold mb-2 text-[#4A6B3F] font-['Poppins']">My Kitchen Journal</h2>
        <p className="text-lg text-gray-600">A history of all the delicious meals you've made.</p>
      </div>
      {history.length > 0 ? (
        <div className="space-y-6">
          {history.map((entry) => (
            <HistoryCard 
                key={entry.id} 
                entry={entry} 
                onRecook={() => onRecook(entry)} 
                onUpdate={(updates) => onUpdate(entry.id, updates)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white/60 rounded-lg">
            <p className="text-gray-600 text-lg">Your cooking history is empty.</p>
            <p className="text-gray-500 mt-2">Once you cook a recipe, it will show up here!</p>
        </div>
      )}
    </div>
  );
};

export default KitchenJournal;
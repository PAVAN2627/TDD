import { Minus, Plus } from 'lucide-react';

interface BookFormProps {
  tickets: number;
  onTicketsChange: (tickets: number) => void;
  maxTickets: number;
}

export function BookForm({ tickets, onTicketsChange, maxTickets }: BookFormProps) {
  const handleDecrease = () => {
    if (tickets > 1) {
      onTicketsChange(tickets - 1);
    }
  };

  const handleIncrease = () => {
    if (tickets < maxTickets) {
      onTicketsChange(tickets + 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value)) {
      onTicketsChange(Math.max(1, Math.min(value, maxTickets)));
    }
  };

  return (
    <div>
      <label className="label">Number of tickets</label>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={tickets <= 1}
          className="btn-secondary w-10 h-10 flex items-center justify-center disabled:opacity-50"
          aria-label="Decrease tickets"
        >
          <Minus className="w-5 h-5" />
        </button>
        
        <input
          type="number"
          value={tickets}
          onChange={handleInputChange}
          min={1}
          max={maxTickets}
          className="input text-center w-20"
          aria-label="Number of tickets"
        />
        
        <button
          type="button"
          onClick={handleIncrease}
          disabled={tickets >= maxTickets}
          className="btn-secondary w-10 h-10 flex items-center justify-center disabled:opacity-50"
          aria-label="Increase tickets"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      
      {tickets > maxTickets && (
        <p className="text-sm text-red-600 mt-1">Only {maxTickets} seats available</p>
      )}
      
      <p className="text-xs text-gray-500 mt-2">
        Max {maxTickets} tickets per booking
      </p>
    </div>
  );
}
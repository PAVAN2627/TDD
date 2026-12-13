import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BookForm } from './BookForm';

describe('BookForm Component', () => {
  const defaultProps = {
    tickets: 2,
    onTicketsChange: vi.fn(),
    maxTickets: 10,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders ticket count correctly', () => {
    render(<BookForm {...defaultProps} />);
    expect(screen.getByDisplayValue('2')).toBeInTheDocument();
  });

  it('decrements tickets when minus button is clicked', () => {
    render(<BookForm {...defaultProps} />);
    const minusButton = screen.getByLabelText('Decrease tickets');
    fireEvent.click(minusButton);
    expect(defaultProps.onTicketsChange).toHaveBeenCalledWith(1);
  });

  it('increments tickets when plus button is clicked', () => {
    render(<BookForm {...defaultProps} />);
    const plusButton = screen.getByLabelText('Increase tickets');
    fireEvent.click(plusButton);
    expect(defaultProps.onTicketsChange).toHaveBeenCalledWith(3);
  });

  it('disables minus button when tickets is 1', () => {
    render(<BookForm {...defaultProps} tickets={1} />);
    const minusButton = screen.getByLabelText('Decrease tickets');
    expect(minusButton).toBeDisabled();
  });

  it('disables plus button when tickets equals maxTickets', () => {
    render(<BookForm {...defaultProps} tickets={10} maxTickets={10} />);
    const plusButton = screen.getByLabelText('Increase tickets');
    expect(plusButton).toBeDisabled();
  });

  it('handles manual input changes', () => {
    render(<BookForm {...defaultProps} />);
    const input = screen.getByDisplayValue('2');
    fireEvent.change(input, { target: { value: '5' } });
    expect(defaultProps.onTicketsChange).toHaveBeenCalledWith(5);
  });

  it('shows max tickets hint', () => {
    render(<BookForm {...defaultProps} maxTickets={5} />);
    expect(screen.getByText(/Max 5 tickets/i)).toBeInTheDocument();
  });
});
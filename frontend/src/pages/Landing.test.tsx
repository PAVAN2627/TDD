import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Landing from './Landing';
import { useAuthStore } from '@/stores/authStore';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/stores/authStore', () => ({
  useAuthStore: vi.fn(),
}));

describe('Landing Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('navigates to /login when View More is clicked while logged out', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
    } as unknown as ReturnType<typeof useAuthStore>);

    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>
    );

    const viewMoreButtons = screen.getAllByRole('button', { name: /view more/i });
    fireEvent.click(viewMoreButtons[0]);

    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('navigates to /events when View More is clicked while logged in', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: true,
    } as unknown as ReturnType<typeof useAuthStore>);

    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>
    );

    const viewMoreButtons = screen.getAllByRole('button', { name: /view more/i });
    fireEvent.click(viewMoreButtons[0]);

    expect(mockNavigate).toHaveBeenCalledWith('/events');
  });
});

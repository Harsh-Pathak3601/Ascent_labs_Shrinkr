import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { LinksProvider } from '../context/LinksContext';
import { HomePage } from '../pages/Home/HomePage';
import { LoginPage } from '../pages/Auth/LoginPage';
import { SignupPage } from '../pages/Auth/SignupPage';
import { NotFoundPage } from '../pages/NotFound/NotFoundPage';
import { PublicLayout } from '../layouts/PublicLayout';

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <LinksProvider>{ui}</LinksProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('SHRINKR Frontend Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Landing page with hero headline, no sidebar, and no pricing', () => {
    const { container } = renderWithProviders(
      <PublicLayout>
        <HomePage />
      </PublicLayout>
    );

    expect(screen.getByRole('heading', { name: /Shorten Links\./i })).toBeInTheDocument();
    expect(container.querySelector('aside')).toBeNull();
    expect(screen.queryByText(/Pricing/i)).toBeNull();
  });

  it('validates empty URL and calls shorten API for valid URL on Landing page', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          link: {
            _id: '1',
            userId: null,
            shortCode: 'abc1234',
            shortUrl: 'http://localhost:5000/abc1234',
            originalUrl: 'https://example.com/article',
            title: 'example.com',
            totalClicks: 0,
            uniqueVisitors: 0,
            isActive: true,
            hasPassword: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            expiresAt: null,
          },
        },
      }),
    } as Response);

    renderWithProviders(<HomePage />);

    const submitBtn = screen.getByRole('button', { name: /^Shorten$/i });
    fireEvent.click(submitBtn);
    expect(screen.getByText(/Please paste a URL to shorten\./i)).toBeInTheDocument();

    const input = screen.getByLabelText(/Long URL to shorten/i);
    fireEvent.change(input, { target: { value: 'https://example.com/article' } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('http://localhost:5000/abc1234')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('validates Login and Signup form fields', () => {
    renderWithProviders(<LoginPage />);
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByText(/Please enter a valid email address\./i)).toBeInTheDocument();

    renderWithProviders(<SignupPage />);
    fireEvent.click(screen.getByRole('button', { name: /Create account/i }));
    expect(screen.getByText(/Full name must be at least 2 characters\./i)).toBeInTheDocument();
  });

  it('renders custom 404 page with Go Home button', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByText(/Oops! Page not found!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go Home/i })).toBeInTheDocument();
  });
});

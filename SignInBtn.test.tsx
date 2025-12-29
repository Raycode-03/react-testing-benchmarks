// SignInBtn.test.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach  , afterEach} from 'vitest';
import '@testing-library/jest-dom/vitest';

// Mock next/image
vi.mock('next/image', () => ({
  default: (props: any) => {
    return <img {...props} />;
  },
}));

// Mock next-auth/react - define mock inside the factory
vi.mock('next-auth/react', () => {
  const mockSignIn = vi.fn();
  return {
    signIn: mockSignIn,
    // Export the mock so we can access it later
    __mockSignIn: mockSignIn,
  };
});

// Mock Button component
vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, disabled, className, variant }: any) => (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={className}
      data-testid="signin-button"
      data-variant={variant}
    >
      {children}
    </button>
  ),
}));

// Mock loading component
vi.mock('@/components/loading/loading', () => ({
  default: ({ loadstate }: any) => (
    loadstate ? <div data-testid="loading">Loading...</div> : null
  ),
}));

// Import the component AFTER all mocks are set up
import SignInBtn from './SignInBtn';
// Import the mocked module to access the mock function
import * as nextAuthReact from 'next-auth/react';

// Cast to access our mock
const mockSignIn = (nextAuthReact as any).__mockSignIn;

describe('SignInBtn', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();
    
    // Mock fetch globally
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      } as Response)
    );
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('renders provider text', () => {
    render(<SignInBtn provider="google" />);
    expect(screen.getByText(/continue with google/i)).toBeInTheDocument();
  });

  it('renders with different provider', () => {
    render(<SignInBtn provider="github" />);
    expect(screen.getByText(/continue with github/i)).toBeInTheDocument();
  });

  it('shows loading state when clicked', async () => {
    render(<SignInBtn provider="google" />);
    
    const button = screen.getByTestId('signin-button');
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('Signing in...')).toBeInTheDocument();
    });
  });

  it('calls signIn function with correct provider', async () => {
    render(<SignInBtn provider="google" />);
    
    const button = screen.getByTestId('signin-button');
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('google', { 
        callbackUrl: "/dashboard" 
      });
    });
  });

  it('clears cookies before OAuth sign-in', async () => {
    render(<SignInBtn provider="google" />);
    
    const button = screen.getByTestId('signin-button');
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/auth/clear_cookies', 
        { method: 'POST' }
      );
    });
  });
});
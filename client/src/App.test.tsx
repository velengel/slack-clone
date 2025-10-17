import { render, screen } from '@testing-library/react';
import App from './App';
import { describe, it, expect } from 'vitest';

describe('App', () => {
  it('renders hello message', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /hello, frontend/i })).toBeInTheDocument();
  });
});

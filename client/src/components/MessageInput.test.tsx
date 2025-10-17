import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import MessageInput from './MessageInput';

describe('MessageInput', () => {
  it('renders an input field and a send button', () => {
    render(<MessageInput onSendMessage={vi.fn()} />);

    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
  });

  it('calls onSendMessage with the input value when the send button is clicked', () => {
    const handleSendMessage = vi.fn();
    render(<MessageInput onSendMessage={handleSendMessage} />);

    const input = screen.getByPlaceholderText('Type your message...');
    fireEvent.change(input, { target: { value: 'Test message' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(handleSendMessage).toHaveBeenCalledTimes(1);
    expect(handleSendMessage).toHaveBeenCalledWith('Test message');
    expect(input).toHaveValue(''); // Input should be cleared after sending
  });

  it('calls onSendMessage with the input value when Enter is pressed', () => {
    const handleSendMessage = vi.fn();
    render(<MessageInput onSendMessage={handleSendMessage} />);

    const input = screen.getByPlaceholderText('Type your message...');
    fireEvent.change(input, { target: { value: 'Another test' } });
    fireEvent.keyPress(input, { key: 'Enter', code: 13, charCode: 13 });

    expect(handleSendMessage).toHaveBeenCalledTimes(1);
    expect(handleSendMessage).toHaveBeenCalledWith('Another test');
    expect(input).toHaveValue(''); // Input should be cleared after sending
  });

  it('does not call onSendMessage if input is empty', () => {
    const handleSendMessage = vi.fn();
    render(<MessageInput onSendMessage={handleSendMessage} />);

    fireEvent.click(screen.getByRole('button', { name: /send/i }));
    expect(handleSendMessage).not.toHaveBeenCalled();
  });
});
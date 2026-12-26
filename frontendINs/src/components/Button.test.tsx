import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/components/Button';

describe('Button', () => {
  it('renders label and handles click', () => {
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Follow</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Follow' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disables interaction while loading', () => {
    render(<Button isLoading>Saving</Button>);
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled();
  });
});

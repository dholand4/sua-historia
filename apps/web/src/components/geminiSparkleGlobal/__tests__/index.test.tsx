import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { GeminiSparkleGlobal } from '..';

describe('GeminiSparkleGlobal', () => {
  it('renders decorative svg sparkle', () => {
    const { container } = renderWithProviders(<GeminiSparkleGlobal size={20} animate />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });
});

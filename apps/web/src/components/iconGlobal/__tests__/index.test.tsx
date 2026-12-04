import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { IconGlobal } from '..';

describe('IconGlobal', () => {
  it('renders an accessible hidden svg for named icon', () => {
    const { container } = renderWithProviders(<IconGlobal name="compass" size={18} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });
});

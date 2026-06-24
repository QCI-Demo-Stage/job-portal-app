import { render, screen, fireEvent } from '@testing-library/react';
import JobCard from './JobCard';

describe('JobCard', () => {
  const defaultProps = {
    title: 'Senior Frontend Developer',
    company: 'Acme Corp',
    location: 'Remote',
    salary: '$120,000 – $150,000',
    onApply: jest.fn(),
  };

  beforeEach(() => {
    defaultProps.onApply.mockClear();
  });

  it('renders job details', () => {
    render(<JobCard {...defaultProps} />);

    expect(screen.getByRole('heading', { name: defaultProps.title })).toBeInTheDocument();
    expect(screen.getByText(defaultProps.company)).toBeInTheDocument();
    expect(screen.getByText(defaultProps.location)).toBeInTheDocument();
    expect(screen.getByText(defaultProps.salary)).toBeInTheDocument();
  });

  it('calls onApply when the Apply button is clicked', () => {
    render(<JobCard {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /apply/i }));

    expect(defaultProps.onApply).toHaveBeenCalledTimes(1);
  });

  it('omits salary when not provided', () => {
    render(
      <JobCard
        title={defaultProps.title}
        company={defaultProps.company}
        location={defaultProps.location}
        onApply={defaultProps.onApply}
      />
    );

    expect(screen.queryByText(defaultProps.salary)).not.toBeInTheDocument();
  });
});

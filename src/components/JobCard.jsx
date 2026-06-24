export default function JobCard({ title, company, location, salary, onApply }) {
  return (
    <article className="job-card" data-testid="job-card">
      <h2 className="job-card__title">{title}</h2>
      <p className="job-card__company">{company}</p>
      <p className="job-card__location">{location}</p>
      {salary && <p className="job-card__salary">{salary}</p>}
      <button type="button" className="job-card__apply" onClick={onApply}>
        Apply
      </button>
    </article>
  );
}

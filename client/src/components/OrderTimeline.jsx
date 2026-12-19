import { formatDateTime } from '../utils/format.js';
import { statusIcon, statusLabel } from '../utils/orderStatus.js';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];

export default function OrderTimeline({ order }) {
  const history = [...(order.statusHistory || [])].sort((a, b) => new Date(a.at) - new Date(b.at));
  const latestByStatus = Object.fromEntries(history.map((entry) => [entry.status, entry]));

  if (order.status === 'cancelled') {
    return (
      <div className="timeline-cancelled">
        <p>
          <strong>✖️ Order cancelled</strong>
        </p>
        <ul className="timeline-notes">
          {history.map((entry, index) => (
            <li key={index}>
              <span>{statusLabel(entry.status)}</span>
              <span className="muted">{formatDateTime(entry.at)}</span>
              {entry.note && <span className="muted">{entry.note}</span>}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(order.status);

  return (
    <ol className="timeline">
      {STEPS.map((step, index) => {
        const entry = latestByStatus[step];
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'todo';
        return (
          <li key={step} className={`timeline-step ${state}`}>
            <span className="timeline-dot" aria-hidden="true">
              {state === 'todo' ? '' : statusIcon(step)}
            </span>
            <div className="timeline-body">
              <strong>{statusLabel(step)}</strong>
              {entry ? (
                <span className="muted">
                  {formatDateTime(entry.at)}
                  {entry.note ? ` · ${entry.note}` : ''}
                </span>
              ) : (
                <span className="muted">Waiting</span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

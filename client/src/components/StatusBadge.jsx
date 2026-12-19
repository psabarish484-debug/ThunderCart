import { statusIcon, statusLabel } from '../utils/orderStatus.js';

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      <span aria-hidden="true">{statusIcon(status)}</span> {statusLabel(status)}
    </span>
  );
}

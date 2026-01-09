export default function EmptyState({ message, icon, action }) {
  return (
    <div
      className="text-center py-20 px-4"
      style={{ color: 'var(--text-muted)' }}
    >
      {icon && (
        <div className="mb-4 opacity-50">
          {icon}
        </div>
      )}
      <p className="text-lg">{message}</p>
      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
}

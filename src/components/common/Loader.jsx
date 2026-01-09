export default function Loader({ size = 'medium', fullScreen = false }) {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-10 h-10 border-4',
    large: 'w-16 h-16 border-4',
  };

  const loader = (
    <div
      className={`${sizeClasses[size]} rounded-full animate-spin`}
      style={{
        borderColor: 'var(--accent)',
        borderTopColor: 'transparent',
      }}
    />
  );

  if (fullScreen) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center z-50"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        {loader}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-20">
      {loader}
    </div>
  );
}

export default function Footer() {
  return (
    <footer
      className="text-center text-xs py-6 transition-colors duration-300"
      style={{
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border)',
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      © {new Date().getFullYear()} Streamlyx. All rights reserved.
    </footer>
  );
}

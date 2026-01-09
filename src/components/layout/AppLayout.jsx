import Header from "./Header";
import Footer from "./Footer";

export default function AppLayout({ children, hideHeader = false, hideFooter = false, fullWidth = false }) {
  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300"
      style={{
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
      }}
    >
      {!hideHeader && <Header />}
      <main className={`flex-1 ${!hideHeader ? 'pt-20' : ''} ${fullWidth ? '' : 'px-4 md:px-8'}`}>
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}

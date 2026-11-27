import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";
function Layout({ children }) {
  return <div className="app-shell">
      <Header />
      <main className="app-main">{children}</main>
      <Footer />
      <ScrollToTop />
    </div>;
}
export {
  Layout as default
};

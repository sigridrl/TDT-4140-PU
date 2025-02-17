import { useEffect, ReactNode } from "react"; // Importer ReactNode

// Angi typen til children som ReactNode
const TopBarEffect = ({ children }: { children: ReactNode }) => {
  // Tar imot children som prop
  useEffect(() => {
    const topBar = document.getElementById("topBar");

    // Sjekk om topBar finnes før vi setter event listener
    if (topBar) {
      let lastScrollTop = 0;

      window.addEventListener("scroll", () => {
        let scrollTop =
          window.pageYOffset || document.documentElement.scrollTop;
        if (scrollTop > lastScrollTop) {
          topBar.style.top = "-50px"; // Skjuler top baren når man skroller ned
        } else {
          topBar.style.top = "60px"; // Vist igjen når man skroller opp
        }
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
      });
    }

    // Rydde opp ved unmount
    return () => {
      window.removeEventListener("scroll", () => {});
    };
  }, []); // Tom array sikrer at effekten kjører kun én gang etter første render

  return (
    <div className="top-bar" id="topBar">
      {children} {/* Vist innholdet som ble sendt inn som children */}
    </div>
  );
};

export default TopBarEffect;

import AttractionCard from "../components/AttractionCard";
import Header from "../components/Header";
import SiteFooter from "../components/SiteFooter";
import { attractions } from "../data/attractions";

function PaginaAtracoesTuristicas() {
  return (
    <>
      <Header />
      <main className="app-main page-shell">
        <section className="tourism-reference">
          <div className="tourism-reference__header">
            <p className="tourism-reference__eyebrow">Atibaia, SP</p>
            <h1>Atrações turísticas de Atibaia e região</h1>
          </div>

          <div className="tourism-reference__list">
            {attractions.map((attraction) => (
              <AttractionCard key={attraction.id} attraction={attraction} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export default PaginaAtracoesTuristicas;

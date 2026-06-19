function formatMeta(attraction) {
  return [attraction.tags?.[0], attraction.time].filter(Boolean).join(" | ");
}

function AttractionCard({ attraction }) {
  return (
    <article className="attraction-list-item">
      <div className={`attraction-list-item__image card-visual--${attraction.visualTone}`}>
        {attraction.image ? (
          <img
            src={attraction.image}
            alt={`Foto de ${attraction.title}`}
            className="attraction-list-item__photo"
          />
        ) : null}
        <span className="attraction-list-item__category">{attraction.category}</span>
      </div>

      <div className="attraction-list-item__content">
        <h2>{attraction.title}</h2>
        <p>{attraction.description}</p>
        <span className="attraction-list-item__meta">{formatMeta(attraction)}</span>

        {attraction.link ? (
          <a
            className="attraction-list-item__button"
            href={attraction.link}
            target="_blank"
            rel="noreferrer"
          >
            Fonte oficial
          </a>
        ) : (
          <button className="attraction-list-item__button" type="button">
            Saiba mais
          </button>
        )}

        {attraction.credit ? (
          <a
            className="attraction-list-item__credit"
            href={attraction.credit.url}
            target="_blank"
            rel="noreferrer"
          >
            {attraction.credit.label}
          </a>
        ) : null}
      </div>
    </article>
  );
}

export default AttractionCard;

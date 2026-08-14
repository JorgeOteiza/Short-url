function RecentLinks({ links, onClear }) {
  if (!links.length) return null;

  return (
    <section className="recent-links" aria-labelledby="recent-title">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Guardados en este navegador</p>
          <h2 id="recent-title">Enlaces recientes</h2>
        </div>
        <button type="button" className="text-button" onClick={onClear}>Limpiar</button>
      </div>

      <ul>
        {links.map((link) => (
          <li key={link.shortId}>
            <div>
              <a href={link.shortUrl} target="_blank" rel="noopener noreferrer">
                {link.shortUrl}
              </a>
              <p title={link.originalUrl}>{link.originalUrl}</p>
            </div>
            <span>{link.visitCount ?? 0} visitas</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RecentLinks;

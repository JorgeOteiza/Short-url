import { useState } from "react";
import { normalizeUrl, validateUrl } from "../utils/url";

function URLForm({ onSubmit, isLoading }) {
  const [inputUrl, setInputUrl] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedUrl = normalizeUrl(inputUrl);
    const error = validateUrl(normalizedUrl);

    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError("");
    onSubmit(normalizedUrl);
  };

  const handleChange = (event) => {
    setInputUrl(event.target.value);
    if (validationError) setValidationError("");
  };

  return (
    <form className="url-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="long-url">Pega aquí tu enlace largo</label>
      <div className="input-group">
        <span className="input-icon" aria-hidden="true">↗</span>
        <input
          id="long-url"
          name="url"
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://ejemplo.com/un-enlace-muy-largo"
          value={inputUrl}
          onChange={handleChange}
          aria-describedby={validationError ? "url-error" : "url-help"}
          aria-invalid={Boolean(validationError)}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? (
            <><span className="spinner" aria-hidden="true" />Acortando</>
          ) : (
            <>Acortar enlace <span aria-hidden="true">→</span></>
          )}
        </button>
      </div>
      {validationError ? (
        <p className="field-error" id="url-error">{validationError}</p>
      ) : (
        <p className="field-help" id="url-help">Debe comenzar con http:// o https://</p>
      )}
    </form>
  );
}

export default URLForm;

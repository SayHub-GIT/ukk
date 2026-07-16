import { RotateCcw } from "lucide-react";

export default function CaptchaField({ question, answer, onAnswerChange, onRefresh, error }) {
  return (
    <div className="captcha-field">
      <div className="captcha-head">
        <div>
          <span className="eyebrow">Captcha</span>
          <p>{question || "Loading captcha..."}</p>
        </div>
        <button className="icon-button" type="button" onClick={onRefresh} aria-label="Refresh captcha">
          <RotateCcw size={18} />
        </button>
      </div>

      <div className="input-shell">
        <input
          autoComplete="off"
          name="captcha_answer"
          onChange={(event) => onAnswerChange(event.target.value)}
          placeholder="Enter answer"
          required
          type="text"
          value={answer}
        />
      </div>
      {error ? <small className="field-error">{error}</small> : null}
    </div>
  );
}

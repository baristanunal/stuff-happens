import React from "react";
import "./ResultModal.css";

/**
 * A reusable modal for displaying results or messages.
 * @param {string} title - The main heading of the modal.
 * @param {string} titleColor - The color for the title text.
 * @param {string} message - The body text of the modal.
 * @param {Array<Object>} buttons - An array of button objects, e.g., [{ label, onClick, className }]
 */
const ResultModal = ({ title, titleColor, message, buttons }) => {
  // Don't render anything if there's no title.
  if (!title) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 style={{ color: titleColor }}>{title}</h2>
        <p dangerouslySetInnerHTML={{ __html: message }} />
        <div className="modal-actions">
          {buttons &&
            buttons.map((button, index) => (
              <button
                key={index}
                onClick={button.onClick}
                className={`btn ${button.className || "btn-secondary"}`}
              >
                {button.label}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ResultModal;

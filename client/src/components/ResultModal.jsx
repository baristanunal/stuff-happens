// client/src/components/ResultModal.jsx

import React from "react";

// Accept the new titleClassName prop
const ResultModal = ({ title, message, buttons, titleClassName }) => {
  if (!title) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        {/* Apply the titleClassName to the h2 element */}
        <h2 className={titleClassName}>{title}</h2>
        {/* Use dangerouslySetInnerHTML to render potential HTML in the message */}
        <p dangerouslySetInnerHTML={{ __html: message }} />
        <div className="modal-actions">
          {buttons?.map((button, index) => (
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

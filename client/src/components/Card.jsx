// client/src/components/Card.jsx

import React, { forwardRef } from "react";

const Card = forwardRef(({ card, isIndexVisible = false, ...props }, ref) => {
  if (!card) {
    return null;
  }

  // A placeholder image in case the card's image URL is broken
  const placeholderImage = `https://placehold.co/200x200/e9ecef/212529?text=${card.name.replace(
    /\s/g,
    "+"
  )}`;

  const serverBaseUrl = "http://localhost:3001/";
  const imageUrl = `${serverBaseUrl}images/${card.image}.png`;

  return (
    <div ref={ref} {...props} className="card">
      <div className="card-image-container">
        <img
          src={imageUrl}
          alt={card.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = placeholderImage;
          }}
        />
      </div>
      <div className="card-content">
        <div className="card-title">{card.name}</div>
        {isIndexVisible && (
          <div className="card-index-wrapper">
            {/* --- FIX: Removed the label, now only showing the number --- */}
            <span className="card-index">{card.index}</span>
          </div>
        )}
      </div>
    </div>
  );
});

export default Card;

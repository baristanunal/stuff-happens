// client/src/components/Card.jsx

import React, { forwardRef } from "react";

const Card = forwardRef(({ card, isIndexVisible = false, ...props }, ref) => {
  if (!card) {
    return null;
  }

  // A placeholder image in case the card's image URL is broken
  const placeholderImage = `https://placehold.co/150x100/e9ecef/212529?text=${card.name.replace(
    /\s/g,
    "+"
  )}`;

  const serverBaseUrl = "http://localhost:3001/";

  // --- FIX: Append the '.png' extension to the image name from the API. ---
  // The API is sending just the base name (e.g., "image28"), but the actual
  // file on the server has an extension. This corrects the URL.
  const imageUrl = `${serverBaseUrl}images/${card.image}.png`;

  return (
    <div ref={ref} {...props} className="card">
      <img
        src={imageUrl}
        alt={card.name}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = placeholderImage;
        }}
      />
      <div className="card-title">{card.name}</div>
      {isIndexVisible && (
        <div className="card-index-wrapper">
          <span className="card-index-label">Bad Luck Index:</span>
          <span className="card-index">{card.cardIndex}</span>
        </div>
      )}
    </div>
  );
});

export default Card;

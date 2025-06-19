// client/src/components/Card.jsx

import React, { forwardRef } from "react";

const Card = forwardRef(({ card, isIndexVisible = false, ...props }, ref) => {
  if (!card) {
    return null;
  }

  // A placeholder image in case the card's image URL is broken
  const placeholderImage = `https://placehold.co/200x200/e9ecef/212529?text=${card.title.replace(
    /\s/g,
    "+"
  )}`;

  const serverBaseUrl = "http://localhost:3001/";
  const imageUrl = `${serverBaseUrl}images/${card.image}.png`;

  // FIX: Check for card.index first, then fall back to card.cardIndex.
  const displayIndex = card.index ?? card.cardIndex;

  return (
    <div ref={ref} {...props} className="card">
      <div className="card-image-container">
        <img
          src={imageUrl}
          alt={card.title}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = placeholderImage;
          }}
        />
      </div>
      <div className="card-content">
        <div className="card-title">{card.title}</div>
        {isIndexVisible && (
          <div className="card-index-wrapper">
            {/* FIX: Use the new displayIndex variable */}
            <span className="card-index">{displayIndex}</span>
          </div>
        )}
      </div>
    </div>
  );
});

export default Card;

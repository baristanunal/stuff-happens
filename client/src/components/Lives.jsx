import React from "react";

// SVG icon for a full heart (a life remaining)
const FullHeart = (props) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const EmptyHeart = (props) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

/**
 * A component to display the player's remaining lives as hearts.
 * @param {number} count - The number of lives remaining (e.g., 2).
 * @param {number} total - The total number of lives the game starts with (e.g., 3).
 */
const Lives = ({ count = 3, total = 3 }) => {
  const hearts = [];

  for (let i = 0; i < total; i++) {
    if (i < count) {
      // If the index is less than the current life count, show a full heart.
      hearts.push(<FullHeart key={`full-${i}`} className="heart-icon full" />);
    } else {
      // Otherwise, show an empty heart.
      hearts.push(
        <EmptyHeart key={`empty-${i}`} className="heart-icon empty" />
      );
    }
  }

  return <div className="lives-container">{hearts}</div>;
};

export default Lives;

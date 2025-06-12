// client/src/pages/GamePage.jsx

import React from "react";
import { useParams } from "react-router-dom";

const GamePage = () => {
  const { gameId } = useParams();
  return <h2>Game Page for Game ID: {gameId}</h2>;
};

export default GamePage;

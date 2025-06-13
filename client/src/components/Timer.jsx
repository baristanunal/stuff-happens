import React, { useState, useEffect } from "react";
import "./Timer.css"; // We will create this stylesheet next

/**
 * A reusable countdown timer component.
 * @param {number} duration - The total time in seconds for the countdown.
 * @param {function} onTimeUp - Callback function to execute when the timer reaches zero.
 * @param {boolean} isPaused - Prop to pause or resume the timer.
 */
const Timer = ({ duration, onTimeUp, isPaused }) => {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    // Ensure timeLeft is reset if the key of the parent component changes
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    // Exit if the timer is paused or has already run out.
    if (isPaused || timeLeft <= 0) {
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    // Cleanup interval on component unmount or when dependencies change.
    return () => clearInterval(intervalId);
  }, [timeLeft, isPaused]);

  // Effect to trigger the onTimeUp callback once when time runs out.
  useEffect(() => {
    if (timeLeft === 0) {
      onTimeUp();
    }
  }, [timeLeft, onTimeUp]);

  // Determine the color of the timer based on time remaining.
  const timerColorClass =
    timeLeft <= 5 ? "red" : timeLeft <= 10 ? "orange" : "";

  return (
    <div className="timer-wrapper">
      <div className={`timer-text ${timerColorClass}`}>{timeLeft}</div>
    </div>
  );
};

export default Timer;

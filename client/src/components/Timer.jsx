import React, { useState, useEffect } from "react";
import "./Timer.css";

/**
 * A reusable countdown timer component.
 * @param {number} duration - The total time in seconds for the countdown.
 * @param {function} onTimeUp - Callback function to execute when the timer reaches zero.
 * @param {boolean} isPaused - Prop to pause or resume the timer.
 */
const Timer = ({ duration, onTimeUp, isPaused }) => {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    // This effect now correctly depends on the `isPaused` state.
    // When a new round starts and isPaused becomes false, the timer resets.
    if (!isPaused) {
      setTimeLeft(duration);
    }
  }, [isPaused, duration]);

  useEffect(() => {
    if (isPaused || timeLeft <= 0) {
      return;
    }
    const intervalId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [timeLeft, isPaused]);

  useEffect(() => {
    if (timeLeft === 0) {
      onTimeUp();
    }
  }, [timeLeft, onTimeUp]);

  const timerColorClass =
    timeLeft <= 5 ? "red" : timeLeft <= 10 ? "orange" : "";

  // The outer 'timer-wrapper' div has been removed for simpler styling.
  return <div className={`timer-text ${timerColorClass}`}>{timeLeft}</div>;
};

export default Timer;

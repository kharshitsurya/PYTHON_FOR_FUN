/**
 * Centralized coordinate transformer between Turtle space and Canvas space.
 * 
 * Turtle space: (0,0) is center, positive Y is upward.
 * Canvas space: (0,0) is top-left, positive Y is downward.
 */

export const toCanvas = (turtleX: number, turtleY: number, canvasWidth: number = 500, canvasHeight: number = 400) => {
  return {
    x: canvasWidth / 2 + turtleX,
    y: canvasHeight / 2 - turtleY,
  };
};

export const toTurtle = (canvasX: number, canvasY: number, canvasWidth: number = 500, canvasHeight: number = 400) => {
  return {
    x: canvasX - canvasWidth / 2,
    y: canvasHeight / 2 - canvasY,
  };
};

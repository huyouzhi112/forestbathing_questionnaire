const WEEKLY_AVERAGE_SPEED = [];

const generateMinutesPlayedData = (month, averageSpeedArray) => {
  return {
    month,
    averageSpeedArray,
  };
};

WEEKLY_AVERAGE_SPEED.push(
  generateMinutesPlayedData("May", [50, 100, 250, 200])
);
WEEKLY_AVERAGE_SPEED.push(
  generateMinutesPlayedData("June", [150, 100, 290, 200])
);

export default WEEKLY_AVERAGE_SPEED;

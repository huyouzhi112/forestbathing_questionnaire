const DAILY_AVERAGE_SPEED = [];

const generateMinutesPlayedData = (weekStartDate, averageSpeedArray) => {
  return {
    weekStartDate,
    averageSpeedArray,
  };
};

DAILY_AVERAGE_SPEED.push(
  generateMinutesPlayedData(
    new Date("06/11/2023, 12:00:00 AM"),
    [50, 100, 250, 200, 150, 100, 290]
  )
);
DAILY_AVERAGE_SPEED.push(
  generateMinutesPlayedData(
    new Date("06/18/2023, 12:00:00 AM"),
    [150, 200, 160, 280, 60, 100, 290]
  )
);

export default DAILY_AVERAGE_SPEED;

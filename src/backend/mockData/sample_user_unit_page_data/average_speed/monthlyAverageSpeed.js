const MONTHLY_AVERAGE_SPEED = [];

const generateMinutesPlayedData = (year, averageSpeedArray) => {
  return {
    year,
    averageSpeedArray,
  };
};

MONTHLY_AVERAGE_SPEED.push(
  generateMinutesPlayedData(
    2022,
    [50, 100, 250, 200, 150, 100, 290, 50, 100, 250, 200, 150]
  )
);
MONTHLY_AVERAGE_SPEED.push(
  generateMinutesPlayedData(
    2023,
    [150, 200, 200, 250, 150, 300, 290, 50, 100, 50, 200, 150]
  )
);

export default MONTHLY_AVERAGE_SPEED;

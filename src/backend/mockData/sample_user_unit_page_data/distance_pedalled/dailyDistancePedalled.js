const DAILY_DISTANCE_PEDALLED = [];

const generateDistancePedalledData = (weekStartDate, distancePedalledArray) => {
  return {
    weekStartDate,
    distancePedalledArray,
  };
};

DAILY_DISTANCE_PEDALLED.push(
  generateDistancePedalledData(
    new Date("06/11/2023, 12:00:00 AM"),
    [5, 20, 25, 10, 20, 10, 15]
  )
);
DAILY_DISTANCE_PEDALLED.push(
  generateDistancePedalledData(
    new Date("06/18/2023, 12:00:00 AM"),
    [5, 20, 5, 20, 25, 15, 10]
  )
);

export default DAILY_DISTANCE_PEDALLED;

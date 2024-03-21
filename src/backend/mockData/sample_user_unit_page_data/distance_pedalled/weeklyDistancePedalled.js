const WEEKLY_DISTANCE_PEDALLED = [];

const generateDistancePedalledData = (month, distancePedalledArray) => {
  return {
    month,
    distancePedalledArray,
  };
};

WEEKLY_DISTANCE_PEDALLED.push(
  generateDistancePedalledData("March", [5, 20, 25, 10])
);
WEEKLY_DISTANCE_PEDALLED.push(
  generateDistancePedalledData("April", [20, 10, 15, 25])
);

export default WEEKLY_DISTANCE_PEDALLED;

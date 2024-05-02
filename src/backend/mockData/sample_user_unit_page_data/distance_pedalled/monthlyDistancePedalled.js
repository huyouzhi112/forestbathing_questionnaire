const MONTHLY_DISTANCE_PEDALLED = [];

const generateDistancePedalledData = (year, distancePedalledArray) => {
  return {
    year,
    distancePedalledArray,
  };
};

MONTHLY_DISTANCE_PEDALLED.push(
  generateDistancePedalledData(
    2022,
    [5, 20, 25, 10, 20, 10, 15, 25, 20, 15, 10, 5]
  )
);
MONTHLY_DISTANCE_PEDALLED.push(
  generateDistancePedalledData(
    2023,
    [15, 25, 20, 10, 5, 15, 10, 20, 25, 5, 10, 15]
  )
);

export default MONTHLY_DISTANCE_PEDALLED;

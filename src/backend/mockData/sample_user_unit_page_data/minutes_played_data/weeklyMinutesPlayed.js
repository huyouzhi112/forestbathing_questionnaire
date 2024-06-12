const WEEKLY_MINUTES_PLAYED = [];

const generateMinutesPlayedData = (
  month,
  soloMinutesPlayedArray,
  withFamilyMinutesPlayedArray
) => {
  return {
    month,
    soloMinutesPlayedArray,
    withFamilyMinutesPlayedArray,
  };
};

WEEKLY_MINUTES_PLAYED.push(
  generateMinutesPlayedData("January", [6, 5, 4, 7], [4, 5, 6, 3])
);
WEEKLY_MINUTES_PLAYED.push(
  generateMinutesPlayedData("February", [5, 6, 5, 8], [5, 4, 5, 4])
);

export default WEEKLY_MINUTES_PLAYED;

const DAILY_MINUTES_PLAYED = [];

const generateMinutesPlayedData = (
  weekStartDate,
  soloMinutesPlayedArray,
  withFamilyMinutesPlayedArray
) => {
  return {
    weekStartDate,
    soloMinutesPlayedArray,
    withFamilyMinutesPlayedArray,
  };
};

DAILY_MINUTES_PLAYED.push(
  generateMinutesPlayedData(
    new Date("06/11/2023, 12:00:00 AM"),
    [6, 5, 4, 7, 6, 3, 6],
    [4, 5, 6, 3, 4, 7, 4]
  )
);
DAILY_MINUTES_PLAYED.push(
  generateMinutesPlayedData(
    new Date("06/18/2023, 12:00:00 AM"),
    [5, 6, 5, 8, 4, 2, 7],
    [5, 4, 5, 4, 3, 8, 6]
  )
);

export default DAILY_MINUTES_PLAYED;

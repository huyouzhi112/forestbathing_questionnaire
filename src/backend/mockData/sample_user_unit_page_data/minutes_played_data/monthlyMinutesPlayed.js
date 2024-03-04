const MONTHLY_MINUTES_PLAYED = [];

const generateMinutesPlayedData = (
  year,
  soloMinutesPlayedArray,
  withFamilyMinutesPlayedArray
) => {
  return {
    year,
    soloMinutesPlayedArray,
    withFamilyMinutesPlayedArray,
  };
};

MONTHLY_MINUTES_PLAYED.push(
  generateMinutesPlayedData(
    2022,
    [6, 5, 4, 7, 6, 3, 6, 3, 2, 6, 8, 9],
    [4, 5, 6, 3, 4, 7, 4, 6, 7, 4, 3, 2]
  )
);
MONTHLY_MINUTES_PLAYED.push(
  generateMinutesPlayedData(
    2023,
    [5, 6, 5, 8, 4, 2, 7, 4, 5, 6, 7, 8],
    [5, 4, 5, 4, 3, 8, 6, 4, 5, 6, 7, 8]
  )
);

export default MONTHLY_MINUTES_PLAYED;

const HOURLY_STATS = [];

const generateHourlyStats = (
  date,
  totalDistanceTravelledArray // Expect 12 (1 value per 2 hours) elements
) => {
  return {
    date,
    totalDistanceTravelledArray,
  };
};

HOURLY_STATS.push(
  generateHourlyStats(
    new Date("06/11/2023, 12:00:00 AM"),
    [60, 80, 40, 70, 60, 70, 60, 70, 25, 40, 25, 60]
  )
);
HOURLY_STATS.push(
  generateHourlyStats(
    new Date("06/12/2023, 12:00:00 AM"),
    [70, 60, 50, 60, 50, 60, 50, 60, 40, 50, 40, 50]
  )
);
HOURLY_STATS.push(
  generateHourlyStats(
    new Date("06/13/2023, 12:00:00 AM"),
    [60, 70, 40, 80, 60, 70, 60, 70, 50, 60, 50, 60]
  )
);

export default HOURLY_STATS;

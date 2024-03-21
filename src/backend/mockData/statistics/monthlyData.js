const MONTHLY_STATS = [];

const generateMonthlyStats = (
  yearStartDate,
  totalDistanceTravelledArray // Expect 12 elements
) => {
  return {
    yearStartDate,
    totalDistanceTravelledArray,
  };
};

MONTHLY_STATS.push(
  generateMonthlyStats(
    new Date("01/01/2023, 12:00:00 AM"),
    [60, 80, 40, 70, 60, 70, 60, 70, 25, 40, 25, 60]
  )
);
MONTHLY_STATS.push(
  generateMonthlyStats(
    new Date("01/01/2024, 12:00:00 AM"),
    [70, 60, 50, 60, 50, 60, 50, 60, 40, 50, 40, 50]
  )
);
MONTHLY_STATS.push(
  generateMonthlyStats(
    new Date("01/01/2025, 12:00:00 AM"),
    [60, 70, 40, 80, 60, 70, 60, 70, 50, 60, 50, 60]
  )
);

export default MONTHLY_STATS;

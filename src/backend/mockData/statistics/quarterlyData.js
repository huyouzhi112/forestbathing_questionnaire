const QUARTERLY_STATS = [];

const generateQuarterlyStats = (
  yearStartDate,
  totalDistanceTravelledArray // Expect 4 elements
) => {
  return {
    yearStartDate,
    totalDistanceTravelledArray,
  };
};

QUARTERLY_STATS.push(
  generateQuarterlyStats(new Date("01/01/2023, 12:00:00 AM"), [60, 40, 25, 60])
);
QUARTERLY_STATS.push(
  generateQuarterlyStats(new Date("01/01/2024, 12:00:00 AM"), [70, 50, 40, 50])
);
QUARTERLY_STATS.push(
  generateQuarterlyStats(new Date("01/01/2025, 12:00:00 AM"), [60, 40, 50, 60])
);

export default QUARTERLY_STATS;

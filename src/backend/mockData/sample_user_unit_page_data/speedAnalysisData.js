const SPEED_ANALYSIS_DATA = [];

const generateSpeedAnalysisData = (
  videoTimePoint,
  speed // In km/h
) => {
  return {
    videoTimePoint,
    speed
  };
};

SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(0, 125));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(5, 290));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(10, 320));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(15, 325));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(20, 325));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(25, 325));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(30, 310));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(35, 325));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(40, 280));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(45, 310));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(50, 302));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(55, 295));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(60, 260));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(65, 252));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(70, 248));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(75, 252));
SPEED_ANALYSIS_DATA.push(generateSpeedAnalysisData(80, 235));

export default SPEED_ANALYSIS_DATA;
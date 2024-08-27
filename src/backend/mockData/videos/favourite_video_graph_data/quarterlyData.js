import { startClock } from "react-native-reanimated";

const QUARTERLY_FAV_VIDEOS = [];

const generateFavVideosGraphData = (favouriteVideoName, timePlayed, startDate) => {
  return [
    {
      favouriteVideoName,
      timePlayed,
      startDate,
    },
    {
      favouriteVideoName,
      timePlayed,
      startDate,
    },
    {
      favouriteVideoName,
      timePlayed,
      startDate,
    },
    {
      favouriteVideoName,
      timePlayed,
      startDate,
    },
  ];
};

QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("Paris 1", 97, "2021-01-01"));
QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("San Francisco 1", 82, "2021-01-01"));
QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("Sphinx 1", 81, "2021-01-01"));
QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("Queen Street 2", 78, "2021-01-01"));

export default QUARTERLY_FAV_VIDEOS;

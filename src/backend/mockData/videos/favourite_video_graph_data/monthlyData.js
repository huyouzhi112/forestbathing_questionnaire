const MONTHLY_FAV_VIDEOS = [];

const generateFavVideosGraphData = (favouriteVideoName, timePlayed) => {
  return {
    favouriteVideoName,
    timePlayed,
  };
};

MONTHLY_FAV_VIDEOS.push(generateFavVideosGraphData("Sphinx 1", 81));
MONTHLY_FAV_VIDEOS.push(generateFavVideosGraphData("Queen Street 2", 78));
MONTHLY_FAV_VIDEOS.push(generateFavVideosGraphData("Amusement Park", 74));
MONTHLY_FAV_VIDEOS.push(generateFavVideosGraphData("Sphinx 2", 71));

export default MONTHLY_FAV_VIDEOS;

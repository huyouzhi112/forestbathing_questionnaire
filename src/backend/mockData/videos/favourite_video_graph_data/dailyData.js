const DAILY_FAV_VIDEOS = [];

const generateFavVideosGraphData = (favouriteVideoName, timePlayed) => {
  return {
    favouriteVideoName,
    timePlayed,
  };
};

DAILY_FAV_VIDEOS.push(generateFavVideosGraphData("Sphinx 2", 71));
DAILY_FAV_VIDEOS.push(generateFavVideosGraphData("Queen Street 1", 64));
DAILY_FAV_VIDEOS.push(generateFavVideosGraphData("Paris 2", 64));
DAILY_FAV_VIDEOS.push(generateFavVideosGraphData("San Francisco 2", 58));

export default DAILY_FAV_VIDEOS;

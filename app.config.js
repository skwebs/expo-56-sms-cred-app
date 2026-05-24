const appJson = require('./app.json');

module.exports = ({ config }) => {
  const isRelease = process.env.BUILD_TYPE === 'release';

  return {
    ...appJson.expo,

    name: isRelease ? appJson.expo.name : `${appJson.expo.name} Dev`,

    slug: appJson.expo.slug,

    android: {
      ...appJson.expo.android,

      package: isRelease ? appJson.expo.android.package : `${appJson.expo.android.package}.dev`,
    },
  };
};

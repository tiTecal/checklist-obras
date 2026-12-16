const env = require("../config/env");

function getLatestVersion(req, res) {
  const host = req.get("host");
  const protocol = req.protocol;
  const apkUrl = `${protocol}://${host}/downloads/app-release.apk`;

  return res.json({
    versionCode: env.appVersion.versionCode,
    versionName: env.appVersion.versionName,
    releaseNotes: env.appVersion.releaseNotes,
    apkUrl,
    mandatory: env.appVersion.mandatory,
  });
}

module.exports = { getLatestVersion };

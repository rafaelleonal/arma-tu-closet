const { withXcodeProject, IOSConfig } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');

// Keep the store icon and its dark variant intact across clean prebuilds.
module.exports = function withChristmasIcon(config) {
  return withXcodeProject(config, (mod) => {
    const root = mod.modRequest.projectRoot;
    const folder = path.join(
      IOSConfig.Paths.getSourceRoot(root),
      'Images.xcassets',
      'Nochebuena.appiconset',
    );
    fs.mkdirSync(folder, { recursive: true });
    const images = ['nochebuena.png', 'nochebuena-dark.png'].map(
      (filename, i) => {
        fs.copyFileSync(
          path.join(root, 'assets/brand', filename),
          path.join(folder, filename),
        );
        return {
          filename,
          idiom: 'universal',
          platform: 'ios',
          size: '1024x1024',
          appearances: i
            ? [{ appearance: 'luminosity', value: 'dark' }]
            : undefined,
        };
      },
    );
    fs.writeFileSync(
      path.join(folder, 'Contents.json'),
      JSON.stringify({ images, info: { version: 1, author: 'expo' } }),
    );
    for (const entry of Object.values(
      mod.modResults.pbxXCBuildConfigurationSection(),
    )) {
      const settings = entry.buildSettings;
      if (settings?.ASSETCATALOG_COMPILER_APPICON_NAME === 'AppIcon')
        settings.ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES = 'Nochebuena';
    }
    return mod;
  });
};

const os = require('os');

let icon;
// Overwrite with own img path like: res/img/[fav]icon.*

switch (os.platform()) {
  case 'linux': // need a *.png img
    icon = 'res/img/icon.png';
    break;
  case 'win32': // need a *.ico img
    icon = 'res/img/icon.ico';
    break;
  default:
    icon = 'res/img/icon.png';
}

const ignore = [
  '.gitea',
  '.idea',
  '.vscode',
  '.eslintrc',
  '.gitignore',
  '.ncurc.json',
  '.prettierrc',
  '.eslintignore',

  '^/config',
  '^/src$',
  '^/img$',
  '^/frontend$',
  '^/scripts',
  '^/test',

  'tsconfig.json',
];

module.exports = {
  packagerConfig: {
    icon,
    ignore,
  },

  makers: [
    {
      platforms: ['linux'],
      name: '@electron-forge/maker-zip'
    },
    {
      name: '@electron-forge/maker-deb',
      platforms: ['linux'],
      config: {
        options: {
          name: 'advs-client',
          productName: 'AdvS-Client',
          bin: 'AdvS-Client',
          description: 'A modern desktop streaming client built with Electron and Vue.js',
          maintainer: 'Kamikaze',
          icon: './res/img/icon.png',
        },
      },
    },
    {
      platforms: ['win32'],
      name: '@electron-forge/maker-squirrel',
      config: {
        authors: 'Kamikaze',
        name: 'AdvS-Client',
        title: 'AdvS-Client',
        productName: "AdvS-Client",
        description: 'A modern desktop streaming client built with Electron and Vue.js, designed to provide a seamless video streaming experience with advanced features and customization options.',
        setupIcon: './res/img/icon.ico',
        loadingGif: './res/img/loading.gif',
        icon,
      }
    }
  ],
};

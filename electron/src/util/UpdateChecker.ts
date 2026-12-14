import { app, dialog, shell } from 'electron';
import { spawn } from 'node:child_process';
import path from 'node:path';
import type { CoreLogChannel } from '@grandlinex/e-kernel';
import fs from 'node:fs';
import downStream from './downloader';
import { axiosGet } from './routedRequest';

/* eslint-disable no-console */

interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

type InstallType = 'windows' | 'deb' | 'manual';

function getInstallType(): InstallType {
  if (process.platform === 'win32') return 'windows';
  // the .deb installs to /usr/lib/advs-client, the zip can be anywhere
  if (
    process.platform === 'linux' &&
    process.execPath.startsWith('/usr/lib/advs-client/')
  ) {
    return 'deb';
  }
  return 'manual';
}

function installDeb(filePath: string): Promise<boolean> {
  return new Promise((resolve) => {
    // pkexec shows the graphical password prompt
    const child = spawn('pkexec', ['apt-get', 'install', '-y', filePath], {
      stdio: 'ignore',
    });
    child.on('error', () => resolve(false));
    child.on('close', (code) => resolve(code === 0));
  });
}

export function VersionMatcher(
  oldVersion: string,
  newVersion: string
): boolean {
  const versionRegex = /^\d+.\d+.\d+$/;

  // Validate both version strings
  if (!versionRegex.test(oldVersion) || !versionRegex.test(newVersion)) {
    return false;
  }

  const oldParts = oldVersion.split('.').map(Number);
  const newParts = newVersion.split('.').map(Number);

  for (let i = 0; i < 3; i++) {
    const oldNum = oldParts[i];
    const newNum = newParts[i];

    if (newNum > oldNum) return true;
    if (newNum < oldNum) return false;
  }

  return false; // Versions are equal
}

export async function getLatestVeresion() {
  const latestRelease = await axiosGet(
    'https://api.github.com/repos/Kamiikaze/AdvS-Client/releases/latest'
  );

  if (!latestRelease || !latestRelease.data) {
    console.error('Failed to fetch latest release information');
    return null;
  }

  return latestRelease.data.tag_name;
}

export default async function checkUpdate(
  logger: CoreLogChannel,
  currentVersion: string,
  downloadPath: string
): Promise<boolean> {
  const latestRelease = await axiosGet(
    'https://api.github.com/repos/Kamiikaze/AdvS-Client/releases/latest'
  );

  if (!latestRelease || !latestRelease.data) {
    logger.error('Failed to fetch latest release information');
    return false;
  }

  const { tag_name: latestVersion, html_url: releaseUrl } = latestRelease.data;
  const { assets } = latestRelease.data;

  logger.log('latestRelease', latestVersion);

  if (!VersionMatcher(currentVersion, latestVersion)) {
    logger.log('No new version available');
    return false;
  }

  const installType = getInstallType();
  const extension = { windows: '.exe', deb: '.deb', manual: null }[installType];
  const asset = extension
    ? assets.find((a: any) => a.name.endsWith(extension))
    : undefined;

  const confirm = await dialog.showMessageBox({
    title: 'Update verfügbar',
    type: 'info',
    buttons: [
      asset ? 'Jetzt Aktualisieren' : 'Download-Seite öffnen',
      'Überspringen',
    ],
    defaultId: 0,
    cancelId: 1,
    message: `Eine neue Version ist verfügbar
    Aktuell: ${currentVersion}
    Neueste: ${latestVersion}`,
  });

  if (confirm.response !== 0) return false;

  if (!asset) {
    await shell.openExternal(releaseUrl);
    return false;
  }

  const setupFilePath = path.join(downloadPath, path.basename(asset.name));

  try {
    fs.rmSync(setupFilePath, { force: true });
  } catch (error) {
    logger.error('Failed to delete old download file:', error);
  }

  logger.log('Download URL:', asset.browser_download_url);

  const setupFile = await downStream(
    asset.browser_download_url,
    { Accept: 'application/octet-stream' },
    downloadPath,
    path.basename(asset.name)
  );

  if (!setupFile) {
    logger.error('Failed to download update');
    dialog.showErrorBox('Update fehlgeschlagen', 'Download fehlgeschlagen.');
    return false;
  }

  logger.log('Updating', setupFilePath);

  if (installType === 'deb') {
    if (!(await installDeb(setupFilePath))) {
      logger.error('Failed to install .deb package');
      dialog.showErrorBox(
        'Update fehlgeschlagen',
        `Bitte manuell installieren:\n${setupFilePath}`
      );
      return false;
    }
    app.relaunch();
  } else {
    spawn(setupFilePath, [], { detached: true, stdio: 'ignore' }).unref();
  }

  app.exit(0);
  return true;
}

const meta = document.querySelector('#release-meta');
async function readJSON(path) {
  const response = await fetch(path, {cache: 'no-cache'});
  if (!response.ok) throw new Error(response.status);
  return response.json();
}
function link(id, address) {
  const anchor = document.getElementById(id);
  if (!address || new URL(address).protocol !== 'https:') return;
  anchor.href = address;
  anchor.hidden = false;
}
if (meta) {
  const stable = readJSON('updates/stable/latest.json').then(release => ({release, preview: false}));
  stable.catch(() => readJSON('preview.json').then(release => ({release, preview: true})))
    .then(({release, preview}) => {
      const installer = release.packages.installer;
      const test = /-test/.test(release.tag || '');
      const version = test ? release.tag + ' 测试预发行' : 'V' + release.version;
      meta.textContent = `${version} · ${release.release_date} · ${(installer.size / 1e6).toFixed(2)} MB`;
      if (test) {
        document.getElementById('gitee').textContent = 'Gitee 下载测试版';
        document.getElementById('github').textContent = 'GitHub 备用下载';
      }
      link('gitee', installer.download_urls[0]);
      link('github', installer.download_urls[1]);
      link('portable', release.packages.portable?.download_urls[0]);
    }).catch(() => {});
}
const history = document.querySelector('#history');
if (history) {
  Promise.all([readJSON('releases.json').catch(() => []), readJSON('preview.json').catch(() => null)])
    .then(([stable, preview]) => {
    const releases = preview ? [...stable, preview] : stable;
    if (!releases.length) return;
    history.replaceChildren();
    for (const release of releases) {
      const item = document.createElement('article');
      const heading = document.createElement('h2');
      const date = document.createElement('time');
      const notes = document.createElement('pre');
      heading.textContent = /-test/.test(release.tag || '') ? release.tag + ' 测试预发行' : 'V' + release.version;
      date.dateTime = date.textContent = release.release_date;
      notes.textContent = release.changelog;
      item.append(heading, date, notes);
      const downloads = document.createElement('div');
      downloads.className = 'detail-links';
      const installer = release.packages?.installer?.download_urls || [];
      for (const [address, title] of [[installer[0], 'Gitee 安装包'], [installer[1], 'GitHub 安装包'],
                                     [release.packages?.portable?.download_urls[0], 'ZIP 便携版']]) {
        if (!address || !address.startsWith('https://')) continue;
        const anchor = document.createElement('a');
        anchor.href = address;
        anchor.textContent = title;
        downloads.append(anchor);
      }
      item.append(downloads);
      history.append(item);
    }
  }).catch(() => {});
}
const dialog = document.querySelector('#preview');
if (dialog?.showModal) {
  for (const anchor of document.querySelectorAll('[data-preview]')) {
    anchor.addEventListener('click', event => {
      event.preventDefault();
      const image = dialog.querySelector('img');
      image.alt = anchor.querySelector('img').alt;
      image.src = anchor.href;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}


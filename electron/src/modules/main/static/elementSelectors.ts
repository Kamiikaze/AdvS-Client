export const AniworldElementSelector = {
  EPISODE: {
    DESCRIPTION: '.text-body',
    HOSTER: {
      LIST: '.hb-host-li button',
    },
  },
  SHOW_LIST: {
    GENRE: {
      LIST: 'h3.h5',
    },
    SHOW: 'li a',
  },
  SHOW: {
    SEASON_LIST: '#season-nav .nav-link',
    EPISODE_LIST: '.episode-row',
    META: '.series-hero__meta > a',
    SEASON_PAGE: {
      EPISODE_NAME: '.episode-title-cell',
      EPISODE_NUMBER: '.episode-number-cell',
      EPISODE_ID: '.episode-eye',
    },
  },
};

export const StoElementSelector = {
  EPISODE: {
    DESCRIPTION: '.text-body',
    HOSTER: {
      LIST: '#episode-links button',
      NAME: 'span',
    },
  },
  SHOW_LIST: {
    GENRE: {
      LIST: 'h3',
    },
    SHOW: 'li a',
  },
  SHOW: {
    SEASON_LIST: '#season-nav .nav-link',
    EPISODE_LIST: '.episode-row',
    META: 'p.text-muted',
    SEASON_PAGE: {
      EPISODE_NAME: '.episode-title-cell',
      EPISODE_NUMBER: '.episode-number-cell',
      EPISODE_ID: '.episode-eye',
    },
  },
};

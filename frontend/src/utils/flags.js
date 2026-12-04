export const countryCodes = {
  "Mexico": "mx",
  "South Africa": "za",
  "South Korea": "kr",
  "Czech Republic": "cz",
  "Canada": "ca",
  "Bosnia & Herzegovina": "ba",
  "Qatar": "qa",
  "Switzerland": "ch",
  "Brazil": "br",
  "Morocco": "ma",
  "Haiti": "ht",
  "Scotland": "gb-sct",
  "USA": "us",
  "Paraguay": "py",
  "Australia": "au",
  "Turkey": "tr",
  "Germany": "de",
  "Curaçao": "cw",
  "Ivory Coast": "ci",
  "Ecuador": "ec",
  "Netherlands": "nl",
  "Japan": "jp",
  "Sweden": "se",
  "Tunisia": "tn",
  "Belgium": "be",
  "Egypt": "eg",
  "Iran": "ir",
  "New Zealand": "nz",
  "Spain": "es",
  "Cape Verde": "cv",
  "Saudi Arabia": "sa",
  "Uruguay": "uy",
  "France": "fr",
  "Senegal": "sn",
  "Iraq": "iq",
  "Norway": "no",
  "Argentina": "ar",
  "Algeria": "dz",
  "Austria": "at",
  "Jordan": "jo",
  "Portugal": "pt",
  "DR Congo": "cd",
  "Uzbekistan": "uz",
  "Colombia": "co",
  "England": "gb-eng",
  "Croatia": "hr",
  "Ghana": "gh",
  "Panama": "pa"
};

export const getFlagUrl = (teamName, width = 80) => {
  const code = countryCodes[teamName];
  return code ? `https://flagcdn.com/w${width}/${code}.png` : null;
};

export const getTeamShortCode = (teamName) => {
  if (!teamName) return 'TBD';
  const overrides = {
    'South Africa': 'RSA',
    'South Korea': 'KOR',
    'Czech Republic': 'CZE',
    'Bosnia & Herzegovina': 'BIH',
    'Saudi Arabia': 'KSA',
    'New Zealand': 'NZL',
    'Ivory Coast': 'CIV',
    'Cape Verde': 'CPV',
    'DR Congo': 'COD',
    'USA': 'USA',
  };
  if (overrides[teamName]) return overrides[teamName];
  return teamName.slice(0, 3).toUpperCase();
};

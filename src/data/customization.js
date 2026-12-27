// Personalization data: Default names, 4 pastel outfit palettes per Guardian, and 12-color Coloring Palette.
// Uniform skin palette (#FCE0C5 / #F3C6A5 / #F7B2AD) & outline (#3E2C27) are NEVER overridden.

export const DEFAULT_NAMES = {
  aisy: 'Aisy',
  salma: 'Salma',
  mikayla: 'Mikayla',
  fatima: 'Fatima',
  kana: 'Kana'
};

export const OUTFIT_PALETTES = {
  aisy: [
    {
      id: 'default',
      nameId: 'Plum & Malam',
      nameEn: 'Plum & Night',
      swatch: '#6D597A',
      overrides: {}
    },
    {
      id: 'lavender',
      nameId: 'Lavender',
      nameEn: 'Lavender',
      swatch: '#9B7EDE',
      overrides: {
        hijab: '#9B7EDE',
        hijabShadow: '#7A5EC2',
        hijabHighlight: '#BEA7F0',
        cape: '#5C80BC',
        capeShadow: '#426296',
        tunic: '#FFFDF7',
        ringColor: '#9B7EDE'
      }
    },
    {
      id: 'berry',
      nameId: 'Berry Manis',
      nameEn: 'Sweet Berry',
      swatch: '#C86D8A',
      overrides: {
        hijab: '#C86D8A',
        hijabShadow: '#A24E6A',
        hijabHighlight: '#E297AF',
        cape: '#6B4E71',
        capeShadow: '#4F3754',
        tunic: '#FFF8EB',
        ringColor: '#C86D8A'
      }
    },
    {
      id: 'sage',
      nameId: 'Sage Hutan',
      nameEn: 'Forest Sage',
      swatch: '#52796F',
      overrides: {
        hijab: '#52796F',
        hijabShadow: '#3A5A52',
        hijabHighlight: '#76A196',
        cape: '#354F52',
        capeShadow: '#25393B',
        tunic: '#F8F9F4',
        ringColor: '#52796F'
      }
    }
  ],
  salma: [
    {
      id: 'default',
      nameId: 'Teal & Krem',
      nameEn: 'Teal & Cream',
      swatch: '#2A9D8F',
      overrides: {}
    },
    {
      id: 'sky',
      nameId: 'Biru Langit',
      nameEn: 'Sky Blue',
      swatch: '#4EA8DE',
      overrides: {
        hijab: '#4EA8DE',
        hijabShadow: '#3483B5',
        hijabHighlight: '#82C8F0',
        vest: '#2B6CB0',
        vestShadow: '#1E4E80',
        tunic: '#F5FAFF',
        ringColor: '#4EA8DE'
      }
    },
    {
      id: 'mint',
      nameId: 'Mint Segar',
      nameEn: 'Fresh Mint',
      swatch: '#52B788',
      overrides: {
        hijab: '#52B788',
        hijabShadow: '#3A8E67',
        hijabHighlight: '#83D1AC',
        vest: '#2D6A4F',
        vestShadow: '#1D4935',
        tunic: '#FFFCE6',
        ringColor: '#52B788'
      }
    },
    {
      id: 'coral',
      nameId: 'Koral Hangat',
      nameEn: 'Warm Coral',
      swatch: '#E07A5F',
      overrides: {
        hijab: '#E07A5F',
        hijabShadow: '#BA5A41',
        hijabHighlight: '#F0A48E',
        vest: '#9C4F3E',
        vestShadow: '#73382B',
        tunic: '#FAF4E8',
        ringColor: '#E07A5F'
      }
    }
  ],
  mikayla: [
    {
      id: 'default',
      nameId: 'Koral & Sage',
      nameEn: 'Coral & Sage',
      swatch: '#F28482',
      overrides: {}
    },
    {
      id: 'buttercup',
      nameId: 'Kuning Aster',
      nameEn: 'Buttercup',
      swatch: '#F9C74F',
      overrides: {
        dress: '#F9C74F',
        dressShadow: '#DDA82E',
        apron: '#90BE6D',
        apronShadow: '#6E994E',
        flower: '#FFADAD',
        ringColor: '#F9C74F'
      }
    },
    {
      id: 'lilac',
      nameId: 'Lilak Peri',
      nameEn: 'Fairy Lilac',
      swatch: '#C792EA',
      overrides: {
        dress: '#C792EA',
        dressShadow: '#A26CC7',
        apron: '#72EFDD',
        apronShadow: '#4AC7B5',
        flower: '#FFE066',
        ringColor: '#C792EA'
      }
    },
    {
      id: 'peach',
      nameId: 'Persik Ceria',
      nameEn: 'Happy Peach',
      swatch: '#FF9F87',
      overrides: {
        dress: '#FF9F87',
        dressShadow: '#E07B63',
        apron: '#A3C9A8',
        apronShadow: '#7EA583',
        flower: '#FFF3B0',
        ringColor: '#FF9F87'
      }
    }
  ],
  fatima: [
    {
      id: 'default',
      nameId: 'Mint & Kuning',
      nameEn: 'Mint & Yellow',
      swatch: '#52B788',
      overrides: {}
    },
    {
      id: 'sky',
      nameId: 'Awan Biru',
      nameEn: 'Cloud Blue',
      swatch: '#64B5F6',
      overrides: {
        overall: '#64B5F6',
        overallShadow: '#4290D1',
        shirt: '#FFD6A5',
        tie: '#FFD6A5',
        ringColor: '#64B5F6'
      }
    },
    {
      id: 'berry',
      nameId: 'Stroberi',
      nameEn: 'Strawberry',
      swatch: '#F48FB1',
      overrides: {
        overall: '#F48FB1',
        overallShadow: '#D16B8E',
        shirt: '#FFF5BA',
        tie: '#FFF5BA',
        ringColor: '#F48FB1'
      }
    },
    {
      id: 'apricot',
      nameId: 'Aprikot',
      nameEn: 'Apricot',
      swatch: '#F6BD60',
      overrides: {
        overall: '#F6BD60',
        overallShadow: '#D4983B',
        shirt: '#B7E4C7',
        tie: '#FFE066',
        ringColor: '#F6BD60'
      }
    }
  ],
  kana: [
    {
      id: 'default',
      nameId: 'Persik & Putih',
      nameEn: 'Peach & White',
      swatch: '#FFB5A7',
      overrides: {}
    },
    {
      id: 'sunshine',
      nameId: 'Mentari',
      nameEn: 'Sunshine',
      swatch: '#FFE066',
      overrides: {
        romper: '#FFE066',
        romperShadow: '#E0C042',
        cape: '#FFFDF2',
        capeShadow: '#EDE8D2',
        ringColor: '#FFE066'
      }
    },
    {
      id: 'aqua',
      nameId: 'Embun Biru',
      nameEn: 'Aqua Dew',
      swatch: '#90E0EF',
      overrides: {
        romper: '#90E0EF',
        romperShadow: '#68BFD1',
        cape: '#F7FDFF',
        capeShadow: '#DDECF0',
        ringColor: '#90E0EF'
      }
    },
    {
      id: 'blossom',
      nameId: 'Sakura',
      nameEn: 'Blossom',
      swatch: '#F9C6D0',
      overrides: {
        romper: '#F9C6D0',
        romperShadow: '#DB9CA9',
        cape: '#F8F0FF',
        capeShadow: '#E4D8F0',
        ringColor: '#F9C6D0'
      }
    }
  ]
};

export const COLORING_PALETTE = [
  '#F28482',
  '#FFB5A7',
  '#FFE066',
  '#95D5B2',
  '#52B788',
  '#72EFDD',
  '#5BC0EB',
  '#A8C5FF',
  '#C8A2FF',
  '#F9C6D0',
  '#E8A85A',
  '#FFFDF7'
];

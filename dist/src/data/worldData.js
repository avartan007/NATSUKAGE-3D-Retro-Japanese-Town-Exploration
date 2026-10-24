export const SAVE_STORAGE_KEY = 'natsukage_save_data_v2';
export const SAVE_SCHEMA_VERSION = 2;
export const WORLD_BOUNDS = {
  minX: -1400,
  maxX: 1400,
  minZ: -1100,
  maxZ: 1100
};
export const MOUNTAIN_PEAKS = [{
  id: "mtn_mount_fuji",
  label: "Mount Fuji (富士山) Sacred Volcano",
  x: -680,
  z: -220,
  baseRadius: 265,
  topRadius: 24,
  height: 220,
  color: 0x2b3d54,
  isSnowCapped: true
}, {
  id: "mtn_north_1",
  label: "Takamiyama North Ridge",
  x: -185,
  z: -265,
  baseRadius: 82,
  topRadius: 10,
  height: 48,
  color: 0x2b3e47
}, {
  id: "mtn_north_2",
  label: "Inari Back Mountain",
  x: -45,
  z: -268,
  baseRadius: 76,
  topRadius: 9,
  height: 44,
  color: 0x2d4249
}, {
  id: "mtn_north_3",
  label: "Chuo North Peak",
  x: 65,
  z: -272,
  baseRadius: 80,
  topRadius: 10,
  height: 46,
  color: 0x263842
}, {
  id: "mtn_north_4",
  label: "Harukawa Highland",
  x: 225,
  z: -268,
  baseRadius: 86,
  topRadius: 11,
  height: 52,
  color: 0x2f464d
}, {
  id: "mtn_saitama_n",
  label: "Saitama Chichibu Peak",
  x: 465,
  z: -340,
  baseRadius: 104,
  topRadius: 14,
  height: 64,
  color: 0x324b4a,
  isSnowCapped: true
}, {
  id: "mtn_south_1",
  label: "Minami South Hill",
  x: -135,
  z: 248,
  baseRadius: 74,
  topRadius: 9,
  height: 40,
  color: 0x2d4047
}, {
  id: "mtn_south_2",
  label: "Gakuen South Ridge",
  x: 15,
  z: 252,
  baseRadius: 78,
  topRadius: 10,
  height: 42,
  color: 0x253640
}, {
  id: "mtn_south_3",
  label: "Harukawa South Bluff",
  x: 245,
  z: 268,
  baseRadius: 88,
  topRadius: 11,
  height: 46,
  color: 0x2e4547
}, {
  id: "mtn_fuji_south",
  label: "Hakone Ashi Mountain",
  x: -385,
  z: 245,
  baseRadius: 98,
  topRadius: 12,
  height: 58,
  color: 0x2b3c46,
  isSnowCapped: true
}, {
  id: "mtn_fuji_west",
  label: "Fuji Five Lakes West Peak",
  x: -960,
  z: 60,
  baseRadius: 135,
  topRadius: 16,
  height: 95,
  color: 0x2c3e50,
  isSnowCapped: true
}, {
  id: "mtn_saitama_far",
  label: "Kanto East Coastal Bluff",
  x: 640,
  z: -360,
  baseRadius: 96,
  topRadius: 12,
  height: 58,
  color: 0x2f464d
}];
export const ROAD_SEGMENTS = [{
  id: 'road_main_ew',
  label: 'Trans-Kanto Grand Expressway (Fuji ↔ Natsukage ↔ Saitama)',
  x: 0,
  z: 0,
  w: 2560,
  d: 9.6,
  isMain: true
}, {
  id: 'road_north_highway_ew',
  label: 'North Fuji-Saitama Bayshore Highway',
  x: 0,
  z: -280,
  w: 2360,
  d: 9.2,
  isMain: true
}, {
  id: 'road_south_highway_ew',
  label: 'South Coastal & Lake Ashi Highway',
  x: 0,
  z: 240,
  w: 2360,
  d: 9.0,
  isMain: true
}, {
  id: 'road_saitama_outer_ns',
  label: 'Saitama Vice Outer Neon Parkway',
  x: 540,
  z: 0,
  w: 9.6,
  d: 1120,
  isMain: true
}, {
  id: 'road_fuji_west_loop_ns',
  label: 'Mount Fuji West Summit Trailway',
  x: -820,
  z: -60,
  w: 9.0,
  d: 980,
  isMain: true
}, {
  id: 'road_downtown_ew',
  label: 'Downtown Tower Skyway Avenue',
  x: -6,
  z: -48,
  w: 128,
  d: 7.4
}, {
  id: 'road_skyline_north_ew',
  label: 'High-Rise North Promenade',
  x: -4,
  z: -68,
  w: 108,
  d: 6.4
}, {
  id: 'road_nightlife_ew',
  label: 'Starlight Neon Boulevard',
  x: 14,
  z: -32,
  w: 248,
  d: 6.8
}, {
  id: 'road_station_ew',
  label: 'Station North Frontage Road',
  x: -48,
  z: -15.5,
  w: 224,
  d: 4.8
}, {
  id: 'road_commercial_ew',
  label: 'Supercenter & Mall Boulevard',
  x: -8,
  z: 36,
  w: 300,
  d: 7.4
}, {
  id: 'road_res_north_ew',
  label: 'Minami Colony 1-Chome Street',
  x: -35,
  z: 58,
  w: 206,
  d: 6.6
}, {
  id: 'road_res_south_ew',
  label: 'Gakuen-mae School Avenue',
  x: -38,
  z: 88,
  w: 204,
  d: 6.4
}, {
  id: 'road_res_loop_ew',
  label: 'Minami Danchi South Loop',
  x: -24,
  z: 118,
  w: 164,
  d: 6.0
}, {
  id: 'road_suburb_outer_ew',
  label: 'South Orchard Perimeter Lane',
  x: -18,
  z: 142,
  w: 152,
  d: 5.6
}, {
  id: 'road_west_outer_ns',
  label: 'West Old Town Perimeter Road',
  x: -142,
  z: 18,
  w: 6.4,
  d: 124
}, {
  id: 'road_west_valley_ns',
  label: 'Takamiyama West Valley Road',
  x: -178,
  z: -18,
  w: 6.2,
  d: 136
}, {
  id: 'road_hilltop_ns',
  label: 'Takamiyama Foot Road',
  x: -105,
  z: 26,
  w: 7.2,
  d: 128
}, {
  id: 'road_shotengai_ns',
  label: 'Suzuran & School Gate Road',
  x: -82,
  z: 42,
  w: 6.6,
  d: 132
}, {
  id: 'road_shrine_ns',
  label: 'Inari Sando Shrine Path',
  x: -66,
  z: -4,
  w: 5.4,
  d: 82
}, {
  id: 'road_oldtown_ns',
  label: 'Kissaten & Cinema Street',
  x: -44,
  z: 24,
  w: 6.2,
  d: 158
}, {
  id: 'road_central_ns',
  label: 'Chuo Central Crossing',
  x: -14,
  z: 26,
  w: 8.0,
  d: 560,
  isMain: true
}, {
  id: 'road_mall_east_ns',
  label: 'Department Store East Lane',
  x: 18,
  z: 6,
  w: 6.6,
  d: 154
}, {
  id: 'road_station_ns',
  label: 'Harukawa Station Rotary Avenue',
  x: 35,
  z: 24,
  w: 6.8,
  d: 168
}, {
  id: 'road_river_west_ns',
  label: 'Harukawa West Embankment',
  x: 58,
  z: 0,
  w: 7.8,
  d: 580
}, {
  id: 'road_river_east_ns',
  label: 'East Bank Waterfront Promenade',
  x: 96,
  z: 0,
  w: 9.0,
  d: 580
}, {
  id: 'road_wangan_loop_ns',
  label: 'Harukawa Bayshore Night Loop',
  x: 128,
  z: 0,
  w: 7.6,
  d: 240
}, {
  id: 'road_east_terrace_ns',
  label: 'East Hillside Terrace Road',
  x: 158,
  z: 0,
  w: 6.4,
  d: 240
}, {
  id: 'road_wangan_north_ew',
  label: 'North River Loop Connector',
  x: 126,
  z: -56,
  w: 72,
  d: 6.4
}, {
  id: 'road_wangan_south_ew',
  label: 'South River Loop Connector',
  x: 126,
  z: 56,
  w: 72,
  d: 6.4
}, {
  id: 'road_saitama_central_ns',
  label: 'Saitama Vice Palm Boulevard',
  x: 460,
  z: 0,
  w: 11.0,
  d: 860,
  isMain: true
}, {
  id: 'road_saitama_east_ns',
  label: 'Omiya Supertall Skyway',
  x: 620,
  z: 0,
  w: 10.0,
  d: 820,
  isMain: true
}, {
  id: 'road_saitama_bay_ns',
  label: 'Vice Marina Ocean Drive',
  x: 750,
  z: 0,
  w: 10.5,
  d: 780
}, {
  id: 'road_saitama_mid_ew',
  label: 'Saitama Blues Neon Strip',
  x: 560,
  z: -120,
  w: 480,
  d: 8.8
}, {
  id: 'road_saitama_south_ew',
  label: 'Vice Marina Yacht & Heliport Way',
  x: 560,
  z: 120,
  w: 480,
  d: 8.8
}, {
  id: 'road_fuji_approach_ns',
  label: 'Fuji Sengen Grand Boulevard',
  x: -460,
  z: 0,
  w: 10.0,
  d: 860,
  isMain: true
}, {
  id: 'road_fuji_scenic_ns',
  label: 'Mount Fuji Skyline Tollway',
  x: -640,
  z: -80,
  w: 9.4,
  d: 820,
  isMain: true
}, {
  id: 'road_fuji_lake_ew',
  label: 'Lake Ashi Onsen Promenade',
  x: -560,
  z: 120,
  w: 460,
  d: 8.4
}, {
  id: 'road_fuji_foothill_ew',
  label: 'Fuji 5th Station Panorama Road',
  x: -560,
  z: -160,
  w: 460,
  d: 8.4
}, {
  id: 'road_diag_shrine_hill',
  label: 'Inari Wooded Slope Diagonal',
  x: -86,
  z: -46,
  w: 48,
  d: 5.4,
  angle: 0.42
}, {
  id: 'road_diag_oldtown_school',
  label: 'Sakura Canal Diagonal Shortcut',
  x: -114,
  z: 48,
  w: 54,
  d: 5.4,
  angle: -0.38
}, {
  id: 'road_diag_downtown_station',
  label: 'Skyline-to-Station Diagonal',
  x: 24,
  z: -40,
  w: 42,
  d: 6.0,
  angle: -0.45
}, {
  id: 'road_diag_park_river',
  label: 'Himawari-to-River Diagonal Path',
  x: 44,
  z: 48,
  w: 38,
  d: 5.2,
  angle: 0.36
}, {
  id: 'road_diag_saitama_bay',
  label: 'Saitama-to-Marina Diagonal Causeway',
  x: 340,
  z: -60,
  w: 180,
  d: 7.5,
  angle: -0.32
}, {
  id: 'road_diag_fuji_trail',
  label: 'Fuji Foothill Diagonal Scenic Way',
  x: -340,
  z: -90,
  w: 190,
  d: 7.5,
  angle: 0.35
}, {
  id: 'road_alley_yokocho',
  label: 'Starlight Lantern Yokocho Alley',
  x: 3,
  z: -18,
  w: 32,
  d: 3.6,
  isPedestrianAlley: true
}, {
  id: 'road_alley_shotengai_back',
  label: 'Shotengai Cedar Backlane',
  x: -95,
  z: 19,
  w: 46,
  d: 3.8,
  isPedestrianAlley: true
}];
export const ROUNDABOUTS = [{
  id: 'roundabout_station_plaza',
  label: 'Harukawa Station Rotary Plaza',
  x: 35,
  z: -3,
  outerRadius: 9.2,
  islandRadius: 3.6
}, {
  id: 'roundabout_downtown_sky',
  label: 'Chuo Tower Fountain Roundabout',
  x: -14,
  z: -48,
  outerRadius: 9.8,
  islandRadius: 4.0
}, {
  id: 'roundabout_residential_park',
  label: 'Himawari Colony Roundabout',
  x: -14,
  z: 88,
  outerRadius: 8.6,
  islandRadius: 3.4
}, {
  id: 'roundabout_saitama_vice',
  label: 'Saitama Shintoshin Neon Palm Rotary',
  x: 460,
  z: 0,
  outerRadius: 16.0,
  islandRadius: 6.5
}, {
  id: 'roundabout_fuji_gate',
  label: 'Fujiyoshida Golden Torii Roundabout',
  x: -460,
  z: 0,
  outerRadius: 15.0,
  islandRadius: 6.0
}];
export const OUTFITS = [{
  id: 'outfit_casual_retro',
  nameEn: '1984 Retro Casual Jacket',
  nameJp: '昭和レトロ・ストリートジャケット',
  category: 'casual',
  garmentStyle: 'casual',
  eraTag: '1984 • Amber Windbreaker & Denim',
  description: 'Natsuki’s signature golden-amber windbreaker over a crimson collar tee, Indigo denim jeans, and portable Walkman headphones.',
  palette: {
    hair: '#1e2436',
    top: '#e8b959',
    bottom: '#2c466e',
    accent: '#d9534f',
    skin: '#f6d5be'
  },
  accessory: 'headphones'
}, {
  id: 'outfit_summer_breeze',
  nameEn: 'Midsummer Polo & Shorts',
  nameJp: '夏休み・半袖シャツとハーフパンツ',
  category: 'summer',
  garmentStyle: 'summer_shorts',
  eraTag: '1983 • Breathable Cotton & Sun Cap',
  description: 'Light sky-blue summer shirt with rolled sleeves, khaki walking shorts, and a sporty sun visor cap for hot August afternoons.',
  palette: {
    hair: '#1e2436',
    top: '#7ce8ff',
    bottom: '#c8b08a',
    accent: '#e05a47',
    skin: '#f6d5be'
  },
  accessory: 'cap'
}, {
  id: 'outfit_school_uniform',
  nameEn: 'Natsukage High School Uniform',
  nameJp: '夏影第一学園・伝統制服',
  category: 'school',
  garmentStyle: 'school_uniform',
  eraTag: '1983 • Navy Blazer & Crimson Tie',
  description: 'Classic Natsukage Municipal School uniform with a tailored deep-navy blazer, crisp white shirt, and crimson ribbon tie.',
  palette: {
    hair: '#1e2436',
    top: '#1f2d4a',
    bottom: '#182238',
    accent: '#d93838',
    skin: '#f6d5be',
    obiOrScarf: '#f4efe6'
  }
}, {
  id: 'outfit_yukata_indigo',
  nameEn: 'Indigo Wave Summer Yukata',
  nameJp: '藍染・青海波の夏浴衣',
  category: 'yukata',
  garmentStyle: 'yukata',
  eraTag: '1978 • Evening Shrine Festival Yukata',
  description: 'Traditional indigo-dyed cotton yukata with geometric wave accents and a warm amber kaku-obi sash, worn with wooden geta sandals.',
  palette: {
    hair: '#1e2436',
    top: '#23395d',
    bottom: '#1d2f4d',
    accent: '#e8a849',
    skin: '#f6d5be',
    obiOrScarf: '#d98a3c',
    patternHex: '#7cc6fe'
  }
}, {
  id: 'outfit_yukata_crimson',
  nameEn: 'Crimson Camellia Festival Yukata',
  nameJp: '茜椿・宵祭り浴衣',
  category: 'yukata',
  garmentStyle: 'yukata',
  eraTag: '1980 • Fireworks & Lantern Walk',
  description: 'Vibrant vermilion-rose cotton yukata patterned with white summer blossoms and tied with a golden brocade obi sash.',
  palette: {
    hair: '#1e2436',
    top: '#b8334a',
    bottom: '#9e283c',
    accent: '#ffd452',
    skin: '#f6d5be',
    obiOrScarf: '#f4c44e',
    patternHex: '#fff0f3'
  }
}, {
  id: 'outfit_kimono_silk',
  nameEn: 'Kyoto Moss-Silk Formal Kimono',
  nameJp: '若竹色・正絹訪問着と金襴帯',
  category: 'kimono',
  garmentStyle: 'kimono',
  eraTag: '1975 • Heirloom Silk & Gold Obi',
  description: 'Refined sage-green and cream formal silk kimono with layered collar trim, wide flowing sleeves, and an ornate gold-embroidered obi.',
  palette: {
    hair: '#1e2436',
    top: '#3f6e58',
    bottom: '#325946',
    accent: '#f7e8c8',
    skin: '#f6d5be',
    obiOrScarf: '#e09f3e',
    patternHex: '#ffd97d'
  }
}, {
  id: 'outfit_winter_coat',
  nameEn: 'Hokkaido Wool Coat & Knit Scarf',
  nameJp: '北国ダッフルコートと手編みマフラー',
  category: 'winter',
  garmentStyle: 'winter_coat',
  eraTag: '1988 • Snowy Boulevard Warmth',
  description: 'Thick camel-wool winter coat paired with a cozy crimson hand-knitted scarf and insulated trousers for snowy winter strolls.',
  palette: {
    hair: '#1e2436',
    top: '#9c6b43',
    bottom: '#262c3a',
    accent: '#d63838',
    skin: '#f6d5be',
    obiOrScarf: '#d63838'
  }
}, {
  id: 'outfit_raincoat_yellow',
  nameEn: 'Showa Marigold Raincoat',
  nameJp: '山吹色のレトロ・レインコート',
  category: 'raincoat',
  garmentStyle: 'raincoat',
  eraTag: '1982 • Rainy Season Vinyl Coat',
  description: 'Waterproof marigold-yellow slicker raincoat with storm-flap buttons and navy rain boots that gleam under neon reflections.',
  palette: {
    hair: '#1e2436',
    top: '#f2b830',
    bottom: '#1f2d42',
    accent: '#42d9e8',
    skin: '#f6d5be',
    obiOrScarf: '#294c7a'
  },
  accessory: 'cap'
}];
export const ELEVATOR_BUILDINGS = [{
  id: 'bld_chuo_tower',
  nameEn: 'Chuo Dai-Ichi Landmark Tower',
  nameJp: '中央第一ランドマークタワー（30階建）',
  district: 'downtown_district',
  floors: [{
    floorCode: '1F',
    floorLabelEn: '1F • Marble Sky-Lobby & Concierge',
    floorLabelJp: '1階・総合ロビー＆受付',
    interiorId: 'int_office_lobby',
    elevatorPos: {
      x: -150,
      y: 0,
      z: -251.5
    },
    stairsPos: {
      x: -157.0,
      y: 0,
      z: -248.0
    }
  }, {
    floorCode: '15F',
    floorLabelEn: '15F • Kanto Trading & Architecture Offices',
    floorLabelJp: '15階・都市設計＆商事オフィスフロア',
    interiorId: 'int_office_floor',
    elevatorPos: {
      x: -112,
      y: 0,
      z: -251.5
    },
    stairsPos: {
      x: -119.0,
      y: 0,
      z: -248.0
    }
  }, {
    floorCode: '30F',
    floorLabelEn: '30F • Panorama Sky Deck & Observatory',
    floorLabelJp: '30階・屋上スカイデッキ展望台',
    interiorId: 'int_office_rooftop',
    elevatorPos: {
      x: -74,
      y: 0,
      z: -251.5
    },
    stairsPos: {
      x: -81.5,
      y: 0,
      z: -248.0
    },
    isRooftop: true
  }]
}, {
  id: 'bld_grand_hotel',
  nameEn: 'Hotel Grand Harukawa Tower',
  nameJp: 'ホテル春川閣タワー（18階建）',
  district: 'riverfront',
  floors: [{
    floorCode: '1F',
    floorLabelEn: '1F • Grand Chandelier Reception Lobby',
    floorLabelJp: '1階・フロントロビー＆ラウンジ',
    interiorId: 'int_hotel_lobby',
    elevatorPos: {
      x: -36,
      y: 0,
      z: -251.5
    },
    stairsPos: {
      x: -43.0,
      y: 0,
      z: -248.0
    }
  }, {
    floorCode: '8F',
    floorLabelEn: '8F • Deluxe River-View Guest Suite 801',
    floorLabelJp: '8階・リバービュー特別客室 801号室',
    interiorId: 'int_hotel_suite',
    elevatorPos: {
      x: 2,
      y: 0,
      z: -250.8
    },
    stairsPos: {
      x: -4.5,
      y: 0,
      z: -248.0
    }
  }, {
    floorCode: '18F',
    floorLabelEn: '18F • Starlight Rooftop Restaurant & Deck',
    floorLabelJp: '18階・最上階スカイラウンジ＆展望テラス',
    interiorId: 'int_hotel_sky_lounge',
    elevatorPos: {
      x: 40,
      y: 0,
      z: -251.5
    },
    stairsPos: {
      x: 32.5,
      y: 0,
      z: -248.0
    },
    isRooftop: true
  }]
}, {
  id: 'bld_chuo_mall',
  nameEn: 'Chuo Plaza Department Store',
  nameJp: '中央デパート本館（多層百貨店）',
  district: 'neon_district',
  floors: [{
    floorCode: '1F',
    floorLabelEn: '1F • Marble Atrium, Hi-Fi Showcase & Food Court',
    floorLabelJp: '1階・噴水アトリウム＆フードコート',
    interiorId: 'int_shopping_mall',
    elevatorPos: {
      x: 52,
      y: 0,
      z: -216.8
    },
    stairsPos: {
      x: 45.5,
      y: 0,
      z: -212.2
    }
  }, {
    floorCode: '3F',
    floorLabelEn: '3F • Kimono Salon, Retro Apparel & Fitting Room',
    floorLabelJp: '3階・呉服サロン＆ファッションブティック',
    interiorId: 'int_mall_fashion',
    elevatorPos: {
      x: 78,
      y: 0,
      z: -251.5
    },
    stairsPos: {
      x: 70.5,
      y: 0,
      z: -248.0
    }
  }, {
    floorCode: 'RF',
    floorLabelEn: 'RF • Rooftop Amusement Plaza & Sky Garden',
    floorLabelJp: '屋上・ファミリー遊園地＆スカイガーデン',
    interiorId: 'int_mall_rooftop',
    elevatorPos: {
      x: 118,
      y: 0,
      z: -251.8
    },
    stairsPos: {
      x: 109.5,
      y: 0,
      z: -248.0
    },
    isRooftop: true
  }]
}];
export const WARDROBE_MIRRORS = [{
  id: 'wardrobe_mizuno_home',
  label: 'Mizuno Residence Cedar Wardrobe & Mirror',
  labelJp: '水野家・桐箪笥と姿見ミラー',
  interiorId: 'int_residential_house',
  position: {
    x: 10.2,
    y: 0,
    z: -213.2
  }
}, {
  id: 'wardrobe_danchi_apt',
  label: 'Apartment 204 Dressing Mirror & Closet',
  labelJp: '団地204号室・クローゼット姿見',
  interiorId: 'int_apartment',
  position: {
    x: -199.8,
    y: 0,
    z: -213.0
  }
}, {
  id: 'wardrobe_mall_fitting',
  label: 'Chuo Mall 3F Boutique Fitting Room & Kimono Rack',
  labelJp: '中央デパート3階・試着室＆呉服フィッティング',
  interiorId: 'int_mall_fashion',
  position: {
    x: 83.5,
    y: 0,
    z: -248.5
  }
}, {
  id: 'wardrobe_hotel_suite',
  label: 'Hotel Suite 801 Full-Length Dressing Mirror',
  labelJp: 'ホテル客室801・ドレッシングミラー',
  interiorId: 'int_hotel_suite',
  position: {
    x: 6.8,
    y: 0,
    z: -248.5
  }
}];
export const DISTRICTS = {
  showa_old_town: {
    id: 'showa_old_town',
    nameEn: 'Showa Old Town',
    nameJp: '昭和旧市街・すずらん商店街',
    eraTag: 'Town 1 (Natsukage) • 1978 Covered Shotengai & Kissaten',
    subtitle: 'Cedar eaves, covered shopping arcades, bakeries, bookstores, record shops, and warm siphon coffee.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -240,
      maxX: -18,
      minZ: -18,
      maxZ: 34
    },
    accentColor: '#d97843',
    mapFillColor: '#3b3026'
  },
  downtown_district: {
    id: 'downtown_district',
    nameEn: 'Downtown High-Rise Core',
    nameJp: '中央高層ビル街・スカイライン地区',
    eraTag: 'Town 1 (Natsukage) • 30F Landmark Tower & Offices',
    subtitle: 'Soaring 20–30 storey office towers with working elevators, rooftop observation decks, cinema, and fountain roundabout.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -52,
      maxX: 22,
      minZ: -120,
      maxZ: -24
    },
    accentColor: '#42d9e8',
    mapFillColor: '#1d283a'
  },
  neon_district: {
    id: 'neon_district',
    nameEn: 'Commercial Supercenter',
    nameJp: '商業スーパーセンター・大黒屋＆中央デパート',
    eraTag: 'Town 1 (Natsukage) • Multi-Floor Dept Store & Supermarket',
    subtitle: 'Multi-floor department store with working elevator to 3F Boutique & Rooftop Sky Garden, plus Daikoku Family Supermarket.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -52,
      maxX: 22,
      minZ: 4,
      maxZ: 44
    },
    accentColor: '#e8a849',
    mapFillColor: '#2c2638'
  },
  nightlife_district: {
    id: 'nightlife_district',
    nameEn: 'Entertainment District',
    nameJp: 'ネオン歓楽街・星光横丁',
    eraTag: 'Town 1 (Natsukage) • Retro Arcade, Karaoke & Ramen Alley',
    subtitle: 'Glowing neon signs, midnight shoyu ramen, 100-yen CRT game center, lantern yokocho alley, and night driving.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -18,
      maxX: 22,
      minZ: -24,
      maxZ: 4
    },
    accentColor: '#e04f8b',
    mapFillColor: '#261d36'
  },
  residential_district: {
    id: 'residential_district',
    nameEn: 'Residential Colony',
    nameJp: '南住宅団地・ひまわり公園',
    eraTag: 'Town 1 (Natsukage) • Detached Homes & Danchi Towers',
    subtitle: 'Sprawling neighborhood of family homes, high-rise apartment blocks, roundabout plaza, pocket parks, and Himawari playground.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -48,
      maxX: 56,
      minZ: 34,
      maxZ: 220
    },
    accentColor: '#6ca188',
    mapFillColor: '#2f4534'
  },
  school_district: {
    id: 'school_district',
    nameEn: 'School District',
    nameJp: '学園地区・夏影第一学園＆部活グラウンド',
    eraTag: 'Town 1 (Natsukage) • School Building, Track & Courts',
    subtitle: 'Municipal school with clocktower, classroom & corridor, sandy running track, clubrooms, and sakura-lined student paths.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -240,
      maxX: -48,
      minZ: 34,
      maxZ: 220
    },
    accentColor: '#f2a65a',
    mapFillColor: '#3c4632'
  },
  shrine_district: {
    id: 'shrine_district',
    nameEn: 'Shrine District',
    nameJp: '稲荷神社境内・参道石段と竹林',
    eraTag: 'Town 1 (Natsukage) • Vermilion Torii Gates & Prayer Hall',
    subtitle: 'Sacred shrine complex on a wooded slope with vermilion torii gates, stone lanterns, cedar prayer hall, and hillside trail.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -88,
      maxX: -48,
      minZ: -54,
      maxZ: -6
    },
    accentColor: '#e63946',
    mapFillColor: '#3a2b28'
  },
  harukawa: {
    id: 'harukawa',
    nameEn: 'Station District',
    nameJp: '春川駅前・ロータリー交通広場',
    eraTag: 'Town 1 (Natsukage) • Grand Station Concourse & Rotary',
    subtitle: 'Railway station hub with rotary roundabout, commercial tower, ticket concourse, departure boards, and 24H Konbini.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: 22,
      maxX: 56,
      minZ: -120,
      maxZ: 34
    },
    accentColor: '#3d9982',
    mapFillColor: '#293e33'
  },
  riverfront: {
    id: 'riverfront',
    nameEn: 'Riverside District',
    nameJp: '春川河川敷・ホテル春川閣＆東岸プロムナード',
    eraTag: 'Town 1 (Natsukage) • 3D River, Bridges & Grand Hotel',
    subtitle: 'Continuous 3D river, three bridges, blossom embankments, and the 18-storey Hotel Grand Harukawa with rooftop sky lounge.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: 56,
      maxX: 250,
      minZ: -220,
      maxZ: 220
    },
    accentColor: '#42b8d9',
    mapFillColor: '#243b3b'
  },
  hilltop_viewpoint: {
    id: 'hilltop_viewpoint',
    nameEn: 'Hilltop District',
    nameJp: '高見山展望台・山頂参道',
    eraTag: 'Town 1 (Natsukage) • Scenic Mountain Road & Panorama',
    subtitle: 'Traversable mountain road and stone lantern trail rising to an observation deck overlooking the entire skyline.',
    townName: 'Town 1: Natsukage Central',
    bounds: {
      minX: -255,
      maxX: -48,
      minZ: -220,
      maxZ: -36
    },
    accentColor: '#9b7ede',
    mapFillColor: '#364a3b'
  },
  saitama_metropolis: {
    id: 'saitama_metropolis',
    nameEn: 'Saitama-Shintoshin Vice Metropolis',
    nameJp: 'さいたま新都心・ネオン摩天楼シティ（第2都市）',
    eraTag: 'Town 2 (Saitama Vice City) • 85m Mega-Towers, Blues Arena & Tank Base',
    subtitle: 'Colossal 50m–85m neon skyscrapers, palm-lined Vice boulevards, Saitama Blues live arena, heliport, and military tank garrison.',
    townName: 'Town 2: Saitama Vice Metropolis',
    bounds: {
      minX: 250,
      maxX: 680,
      minZ: -1100,
      maxZ: 1100
    },
    accentColor: '#ff4da6',
    mapFillColor: '#2a1b3d'
  },
  vice_bay_marina: {
    id: 'vice_bay_marina',
    nameEn: 'Vice Bay Marina & Ocean Drive',
    nameJp: 'ヴァイス湾岸マリーナ＆スピードボート港（第2都市）',
    eraTag: 'Town 2 (Saitama Vice City) • Speedboat Harbor, Beach & Neon Palms',
    subtitle: 'Sun-drenched Vice bayfront boardwalk, twin-outboard speedboats, yacht piers, and oceanfront neon hotels.',
    townName: 'Town 2: Saitama Vice Metropolis',
    bounds: {
      minX: 680,
      maxX: 1400,
      minZ: -1100,
      maxZ: 1100
    },
    accentColor: '#00f5d4',
    mapFillColor: '#16384c'
  },
  fuji_lake_town: {
    id: 'fuji_lake_town',
    nameEn: 'Fujiyoshida & Lake Ashi Onsen Town',
    nameJp: '富士吉田・芦ノ湖温泉郷と五重塔（第3都市）',
    eraTag: 'Town 3 (Fuji Region) • Chureito Pagoda, Crater Lake & Ryokans',
    subtitle: 'Traditional hot-spring resort town on the shores of Crater Lake with a 5-storey vermilion pagoda, boat pier, and Fuji views.',
    townName: 'Town 3: Fujiyoshida & Mt. Fuji',
    bounds: {
      minX: -560,
      maxX: -255,
      minZ: -1100,
      maxZ: 1100
    },
    accentColor: '#ff6b6b',
    mapFillColor: '#2e3d30'
  },
  mount_fuji_summit: {
    id: 'mount_fuji_summit',
    nameEn: 'Mount Fuji (富士山) Sacred Peak',
    nameJp: '霊峰・富士山（白雪の山頂火口と浅間大社）',
    eraTag: 'Town 3 (Fuji Region) • 220m Iconic Snow-Capped Volcano & Heli Summit',
    subtitle: 'Japan’s iconic snow-crowned volcano rising 220m above the western horizon, reachable via scenic foothill roads or helicopter flight.',
    townName: 'Town 3: Fujiyoshida & Mt. Fuji',
    bounds: {
      minX: -1400,
      maxX: -560,
      minZ: -1100,
      maxZ: 1100
    },
    accentColor: '#a8dadc',
    mapFillColor: '#3b4d5e'
  }
};
export const QUEST_INFO = {
  not_started: {
    title: 'The Forgotten Cassette',
    titleJp: '忘れられたカセットテープ',
    stepLabel: 'Step 1 of 3 • Rumor in the Old Town',
    objective: 'Speak with Kenji Morimoto outside Tasogare Records in Showa Old Town.',
    hint: 'Walk west along the main street in Showa Old Town (X: -36, Z: -6.5).',
    targetPos: {
      x: -36,
      z: -6.5
    }
  },
  search_riverside: {
    title: 'The Forgotten Cassette',
    titleJp: '忘れられたカセットテープ',
    stepLabel: 'Step 2 of 3 • Along the Harukawa Embankment',
    objective: 'Find the lost amber cassette ("Harukawa Evening Breeze \'84") near the Harukawa riverside bench.',
    hint: 'Walk, bike, drive, or take the train east to Harukawa Riverfront (X: 62, Z: 12) by the willow bench.',
    targetPos: {
      x: 62,
      z: 12
    }
  },
  return_to_kenji: {
    title: 'The Forgotten Cassette',
    titleJp: '忘れられたカセットテープ',
    stepLabel: 'Step 3 of 3 • Return to Tasogare Records',
    objective: 'Deliver the recovered cassette tape to Kenji Morimoto at Tasogare Records.',
    hint: 'Return west to Showa Old Town and speak with Kenji (X: -36, Z: -6.5).',
    targetPos: {
      x: -36,
      z: -6.5
    }
  },
  completed: {
    title: 'The Forgotten Cassette',
    titleJp: '忘れられたカセットテープ',
    stepLabel: 'Completed • Memory Restored',
    objective: 'Quest Complete! "Echoes of Summer 1984" unlocked in your Memories Journal.',
    hint: 'Explore all 3 Towns, Mount Fuji, type cheat codes (CAR, BIKE, TANK, HELI, BOAT), or build railway tracks [B]!',
    targetPos: null
  }
};
export const SIDE_QUESTS = [{
  id: 'sq_bakery_delivery',
  title: 'The Missing Melon-Pan Delivery',
  titleJp: 'すずらんベーカリー・消えた配達木箱',
  giverName: 'Hana Kimura (Suzuran Bakery)',
  giverNpcId: 'npc_baker_hana',
  district: 'showa_old_town',
  description: 'Hana Kimura at Suzuran Shotengai Bakery is missing her afternoon crate of fresh melon-pan and Hokkaido milk bread, accidentally unloaded at Showa-mae Station.',
  objectiveNotStarted: 'Speak with Hana Kimura outside Suzuran Bakery (X: -86, Z: -4.8) or check Showa-mae Station platform.',
  objectiveActive: 'Retrieve the Bakery Delivery Crate at Showa-mae Station Platform (X: -79.5, Z: -17.0) and inform Hana Kimura.',
  completedSummary: 'Recovered the warm melon-pan crate from Showa-mae Station for Hana Kimura.',
  rewardText: 'Unlocked Memory: "Golden Hour under the Arcade Skylight"',
  rewardMemoryId: 'mem_bakery_warmth',
  targetPos: {
    x: -79.5,
    z: -17.0
  }
}, {
  id: 'sq_old_town_photos',
  title: 'Sepia Snapshots of Natsukage',
  titleJp: '旧市街と街角の懐かし写真集め',
  giverName: 'Renji Fujimoto (Hilltop Photographer)',
  giverNpcId: 'npc_hilltop_photographer',
  district: 'hilltop_viewpoint',
  description: 'Landscape photographer Renji Fujimoto is compiling an exhibition of vintage photographs hidden around Showa Old Town, Starlight Arcade, and Himawari Park.',
  objectiveNotStarted: 'Collect vintage photographs around the town or speak with Renji at Takamiyama Hilltop (X: -100, Z: -87).',
  objectiveActive: 'Find at least 2 vintage photographs (Showa Old Town X: -55.5, Z: 10.5; Arcade Alley X: 13.5, Z: -10.5; or Park X: 14.5, Z: 58.5).',
  completedSummary: 'Collected vintage snapshots capturing three decades of summer life in Natsukage-cho.',
  rewardText: 'Unlocked Memory: "Sunset Over Natsukage Panorama"',
  rewardMemoryId: 'mem_hilltop_panorama',
  targetPos: {
    x: -55.5,
    z: 10.5
  }
}, {
  id: 'sq_station_parcel',
  title: 'Express Parcel to Harukawa Station',
  titleJp: '商業区から春川駅長への急行小包',
  giverName: 'Masao Ota (Daikoku Supermarket)',
  giverNpcId: 'npc_supermarket_manager',
  district: 'neon_district',
  description: 'Manager Masao Ota at Daikoku Family Supermarket has an urgent commuter festival banner parcel that needs to be delivered to Stationmaster Sato at Harukawa Station.',
  objectiveNotStarted: 'Speak with Manager Masao Ota outside Daikoku Supermarket (X: -28, Z: 23.5) to pick up the parcel.',
  objectiveActive: 'Deliver the Commuter Festival Parcel to Stationmaster Sato at Harukawa Station (X: 36, Z: -9.5).',
  completedSummary: 'Delivered the festival parcel from Daikoku Supermarket to Stationmaster Sato at Harukawa Station.',
  rewardText: 'Unlocked Memory: "5 PM Chimes & Supermarket Baskets"',
  rewardMemoryId: 'mem_supermarket_evening',
  targetPos: {
    x: 36,
    z: -9.5
  }
}, {
  id: 'sq_shrine_memory',
  title: 'Whisper of the Inari Lanterns',
  titleJp: '稲荷神社・石灯籠の忘れられた記憶',
  giverName: 'Inari Shrine Sanctuary',
  giverNpcId: 'npc_aoi',
  district: 'shrine_district',
  description: 'Local legend says offering a prayer at the sacred bronze bell inside the Inari Shrine Hall or drawing an Omikuji fortune awakens a forgotten memory of the 1975 lantern festival.',
  objectiveNotStarted: 'Visit the Shrine District (X: -68, Z: -9.8), enter Inari Shrine Hall or draw an Omikuji fortune outside.',
  objectiveActive: 'Ring the sacred bronze bell inside Inari Shrine Hall (or draw Omikuji at X: -66.5, Z: -7.2).',
  completedSummary: 'Paid respects at Inari Shrine Sanctuary and awakened the memory of the 1975 paper lantern festival.',
  rewardText: 'Unlocked Memory: "Vermilion Torii & Cedar Lanterns"',
  rewardMemoryId: 'mem_shrine_lanterns',
  targetPos: {
    x: -68,
    z: -9.8
  }
}, {
  id: 'sq_special_record',
  title: 'The 1982 Amber City-Pop Pressing',
  titleJp: '黄昏レコード・幻の82年シティポップLP',
  giverName: 'Kenji Morimoto (Tasogare Records)',
  giverNpcId: 'npc_kenji',
  district: 'showa_old_town',
  description: 'Music lovers rumor that a rare 1982 translucent amber pressing ("Amber Twilight LP") is tucked near Tasogare Records and can be auditioned on the listening room turntable.',
  objectiveNotStarted: 'Find "Amber Twilight LP" (X: -40.5, Z: -6.8) or browse the vinyl crates inside Tasogare Records.',
  objectiveActive: 'Step inside Tasogare Records (X: -36, Z: -7.5) and sample the vinyl crates on the store turntable.',
  completedSummary: 'Discovered and sampled the rare 1982 City-Pop LP at Tasogare Records.',
  rewardText: 'Unlocked Memory: "Obi Strips & Sunset Grooves"',
  rewardMemoryId: 'mem_vinyl_crates',
  targetPos: {
    x: -36,
    z: -7.5
  }
}, {
  id: 'sq_skyline_panorama',
  title: '30th-Floor Skyline Observatory',
  titleJp: '高層ビル最上階・30階スカイデッキの眺望',
  giverName: 'Kaori Mizushima (Chuo Tower Concierge)',
  giverNpcId: 'npc_tower_concierge',
  district: 'downtown_district',
  description: 'Take the high-speed elevator inside Chuo Dai-Ichi Landmark Tower (X: 14, Z: -34.2) or Hotel Grand Harukawa (X: 112, Z: -17.4) to the rooftop observation deck and look through the telescope.',
  objectiveNotStarted: 'Enter Chuo Dai-Ichi Tower in Downtown (X: 14, Z: -34.2) and ride the elevator to 30F Sky Deck.',
  objectiveActive: 'Use the elevator to reach 30F Sky Deck (or 18F Hotel Sky Lounge) and inspect the panoramic telescope.',
  completedSummary: 'Rode the high-rise elevator to the rooftop observatory and admired the Natsukage-cho skyline.',
  rewardText: 'Unlocked Memory: "Thirty Floors Above the Twilight Boulevards"',
  rewardMemoryId: 'mem_skyline_deck',
  targetPos: {
    x: 14,
    z: -34.2
  }
}, {
  id: 'sq_yukata_festival',
  title: 'Festival Attire & Seasonal Stroll',
  titleJp: '衣替えと祭りの装い（浴衣・着物コレクション）',
  giverName: 'Chuo Mall 3F Kimono Salon',
  giverNpcId: 'npc_mall_clerk',
  district: 'neon_district',
  description: 'Visit any Wardrobe Mirror (inside Mizuno Residence, Chuo Mall 3F Boutique, or open Wardrobe [C]) and apply a Traditional Yukata, Kimono, or Seasonal Outfit.',
  objectiveNotStarted: 'Open the Wardrobe [C] or visit Chuo Mall 3F Boutique (X: 2, Z: 26.5) to change into a new outfit.',
  objectiveActive: 'Select and Apply any Yukata, Kimono, or Seasonal Outfit in the Character Wardrobe.',
  completedSummary: 'Changed into a traditional or seasonal outfit in the Character Wardrobe.',
  rewardText: 'Unlocked Memory: "Silk Sleeves & Seasonal Winds"',
  rewardMemoryId: 'mem_wardrobe_seasons',
  targetPos: {
    x: 2,
    z: 26.5
  }
}];
export const INTERIORS = {
  int_kissaten: {
    id: 'int_kissaten',
    nameEn: 'Kissaten Kohaku Large Café',
    nameJp: '純喫茶 琥珀（店内サロン）',
    subtitle: '1979 • Window Seats, Group Booths, Lounge Sofa & Siphon Counter',
    district: 'showa_old_town',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -52,
      y: 0,
      z: 7.8
    },
    exteriorReturnPos: {
      x: -52,
      y: 0,
      z: 6.4
    },
    roomCenter: {
      x: -160,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 18,
      depth: 15,
      height: 4.8
    },
    spawnPos: {
      x: -160,
      y: 0,
      z: -204.0
    },
    exitDoorPos: {
      x: -160,
      y: 0,
      z: -202.8
    },
    wallColor: 0x3d271d,
    floorColor: 0x4f3222,
    accentColor: 0xd99b43
  },
  int_ramen: {
    id: 'int_ramen',
    nameEn: 'Ramen Tatsu Restaurant',
    nameJp: '中華そば ラーメン龍（店内）',
    subtitle: '1986 • Red Counter Stools, Kitchen Stock Pots, Tables & Menu Boards',
    district: 'nightlife_district',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -6,
      y: 0,
      z: -7.5
    },
    exteriorReturnPos: {
      x: -6,
      y: 0,
      z: -6.2
    },
    roomCenter: {
      x: -125,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 15,
      depth: 13,
      height: 4.5
    },
    spawnPos: {
      x: -125,
      y: 0,
      z: -204.8
    },
    exitDoorPos: {
      x: -125,
      y: 0,
      z: -203.7
    },
    wallColor: 0x42241e,
    floorColor: 0x332f2c,
    accentColor: 0xe63946
  },
  int_konbini: {
    id: 'int_konbini',
    nameEn: 'Harukawa 24H Mart',
    nameJp: 'はるかわマート（コンビニ店内）',
    subtitle: '1992 • Refrigerators, Shelves, Magazine Racks & Hot Oden Checkout',
    district: 'harukawa',
    floorTag: '1F',
    exteriorDoorPos: {
      x: 32,
      y: 0,
      z: 9.2
    },
    exteriorReturnPos: {
      x: 32,
      y: 0,
      z: 7.6
    },
    roomCenter: {
      x: -90,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 16,
      depth: 13,
      height: 4.4
    },
    spawnPos: {
      x: -90,
      y: 0,
      z: -204.8
    },
    exitDoorPos: {
      x: -90,
      y: 0,
      z: -203.7
    },
    wallColor: 0xebe6d8,
    floorColor: 0xc9c4b5,
    accentColor: 0x2c8c56
  },
  int_record_shop: {
    id: 'int_record_shop',
    nameEn: 'Tasogare Records & Music Store',
    nameJp: '黄昏レコード店（店内試聴室）',
    subtitle: '1978 • City Pop Vinyl Bins, Posters & Turntable Listening Area',
    district: 'showa_old_town',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -36,
      y: 0,
      z: -7.5
    },
    exteriorReturnPos: {
      x: -36,
      y: 0,
      z: -6.2
    },
    roomCenter: {
      x: -55,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 15,
      depth: 13,
      height: 4.6
    },
    spawnPos: {
      x: -55,
      y: 0,
      z: -204.8
    },
    exitDoorPos: {
      x: -55,
      y: 0,
      z: -203.7
    },
    wallColor: 0x4a3322,
    floorColor: 0x5c3d28,
    accentColor: 0xe07a47
  },
  int_arcade: {
    id: 'int_arcade',
    nameEn: 'Starlight Retro Game Center',
    nameJp: 'ゲームセンター星光（店内）',
    subtitle: '1986 • Multiple CRT Cabinets, Stools & Playable Highway Minigame',
    district: 'nightlife_district',
    floorTag: '1F',
    exteriorDoorPos: {
      x: 10,
      y: 0,
      z: 7.8
    },
    exteriorReturnPos: {
      x: 10,
      y: 0,
      z: 6.4
    },
    roomCenter: {
      x: -20,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 17,
      depth: 14,
      height: 4.8
    },
    spawnPos: {
      x: -20,
      y: 0,
      z: -204.5
    },
    exitDoorPos: {
      x: -20,
      y: 0,
      z: -203.3
    },
    wallColor: 0x181d30,
    floorColor: 0x221b38,
    accentColor: 0x29e3ff
  },
  int_residential_house: {
    id: 'int_residential_house',
    nameEn: 'Mizuno Family Residence',
    nameJp: '水野家の住まい（居間・台所・寝室・姿見）',
    subtitle: '1984 • Tatami Living Room, Kitchen Counter, Bedroom & Wardrobe Mirror',
    district: 'residential_district',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -20,
      y: 0,
      z: 48.2
    },
    exteriorReturnPos: {
      x: -20,
      y: 0,
      z: 46.2
    },
    roomCenter: {
      x: 15,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 17,
      depth: 14,
      height: 4.4
    },
    spawnPos: {
      x: 15,
      y: 0,
      z: -204.5
    },
    exitDoorPos: {
      x: 15,
      y: 0,
      z: -203.3
    },
    wallColor: 0xd8ceb8,
    floorColor: 0x7c8c58,
    accentColor: 0xc86432
  },
  int_apartment: {
    id: 'int_apartment',
    nameEn: 'Minami Danchi Apartment 204',
    nameJp: '南団地204号室（リビング・出窓バルコニー・クローゼット）',
    subtitle: '1987 • Compact Living Space, Kitchenette, Wardrobe Closet & Balcony Window',
    district: 'residential_district',
    floorTag: '2F',
    exteriorDoorPos: {
      x: -4,
      y: 0,
      z: 64.5
    },
    exteriorReturnPos: {
      x: -4,
      y: 0,
      z: 62.6
    },
    roomCenter: {
      x: -195,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 14,
      depth: 12,
      height: 4.3
    },
    spawnPos: {
      x: -195,
      y: 0,
      z: -205.5
    },
    exitDoorPos: {
      x: -195,
      y: 0,
      z: -204.3
    },
    wallColor: 0xe6dfd3,
    floorColor: 0x9c7a54,
    accentColor: 0x42b8d9
  },
  int_shopping_mall: {
    id: 'int_shopping_mall',
    nameEn: 'Chuo Plaza Mall 1F Atrium & Food Court',
    nameJp: '中央デパート1階（噴水広場・エレベーター・フードコート）',
    subtitle: '1988 • 1F Marble Atrium, Working Elevator to 3F & RF, Hi-Fi Shop & Food Court',
    district: 'neon_district',
    floorTag: '1F',
    elevatorBuildingId: 'bld_chuo_mall',
    exteriorDoorPos: {
      x: 2,
      y: 0,
      z: 26.5
    },
    exteriorReturnPos: {
      x: 2,
      y: 0,
      z: 24.5
    },
    roomCenter: {
      x: 52,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 22,
      depth: 16,
      height: 6.4
    },
    spawnPos: {
      x: 52,
      y: 0,
      z: -203.5
    },
    exitDoorPos: {
      x: 52,
      y: 0,
      z: -202.2
    },
    wallColor: 0xe8dfd1,
    floorColor: 0xb8afa0,
    accentColor: 0xe04f8b
  },
  int_station_concourse: {
    id: 'int_station_concourse',
    nameEn: 'Harukawa Station Concourse & Shops',
    nameJp: '春川駅・改札コンコース＆売店',
    subtitle: '1992 • Ticket Gates, Departure Board, Waiting Benches & Kiosk',
    district: 'harukawa',
    floorTag: '1F',
    exteriorDoorPos: {
      x: 36,
      y: 0,
      z: -11.4
    },
    exteriorReturnPos: {
      x: 36,
      y: 0,
      z: -9.8
    },
    roomCenter: {
      x: 90,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 18,
      depth: 14,
      height: 5.0
    },
    spawnPos: {
      x: 90,
      y: 0,
      z: -204.5
    },
    exitDoorPos: {
      x: 90,
      y: 0,
      z: -203.3
    },
    wallColor: 0xd6dee6,
    floorColor: 0x6e7680,
    accentColor: 0x2b6cb0
  },
  int_supermarket: {
    id: 'int_supermarket',
    nameEn: 'Daikoku Family Supermarket',
    nameJp: '大黒屋スーパーマーケット（食品・日用品売場）',
    subtitle: '1985 • Grocery Aisles, Fresh Produce, Red Baskets & Checkout Registers',
    district: 'neon_district',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -28,
      y: 0,
      z: 26.5
    },
    exteriorReturnPos: {
      x: -28,
      y: 0,
      z: 24.5
    },
    roomCenter: {
      x: 126,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 19,
      depth: 15,
      height: 4.8
    },
    spawnPos: {
      x: 126,
      y: 0,
      z: -204.0
    },
    exitDoorPos: {
      x: 126,
      y: 0,
      z: -202.8
    },
    wallColor: 0xf4efe4,
    floorColor: 0xd9d2c4,
    accentColor: 0xd93838
  },
  int_school: {
    id: 'int_school',
    nameEn: 'Natsukage Municipal School Classroom & Hall',
    nameJp: '夏影第一学園（教室・黒板・廊下・職員室）',
    subtitle: '1983 • Wooden Desks, Chalk Blackboard, Corridor Lockers & Staff Desk',
    district: 'school_district',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -68,
      y: 0,
      z: 77.5
    },
    exteriorReturnPos: {
      x: -68,
      y: 0,
      z: 75.2
    },
    roomCenter: {
      x: 162,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 19,
      depth: 15,
      height: 4.8
    },
    spawnPos: {
      x: 162,
      y: 0,
      z: -204.0
    },
    exitDoorPos: {
      x: 162,
      y: 0,
      z: -202.8
    },
    wallColor: 0xe6decb,
    floorColor: 0x8c6442,
    accentColor: 0x2e6f56
  },
  int_shrine_hall: {
    id: 'int_shrine_hall',
    nameEn: 'Inari Shrine Prayer Hall & Courtyard',
    nameJp: '稲荷神社・拝殿と灯籠境内',
    subtitle: '1975 • Sacred Offering Hall, Paper Lanterns, Torii & Cedar Courtyard',
    district: 'shrine_district',
    floorTag: '1F',
    exteriorDoorPos: {
      x: -68,
      y: 0,
      z: -9.8
    },
    exteriorReturnPos: {
      x: -68,
      y: 0,
      z: -8.0
    },
    roomCenter: {
      x: 196,
      y: 0,
      z: -210
    },
    roomSize: {
      width: 16,
      depth: 14,
      height: 5.2
    },
    spawnPos: {
      x: 196,
      y: 0,
      z: -204.2
    },
    exitDoorPos: {
      x: 196,
      y: 0,
      z: -203.2
    },
    wallColor: 0x522a1d,
    floorColor: 0x6b4c35,
    accentColor: 0xc83728
  },
  int_office_lobby: {
    id: 'int_office_lobby',
    nameEn: 'Chuo Dai-Ichi Tower 1F Sky-Lobby',
    nameJp: '中央第一ビル 1階（総合ロビー・エレベーターホール）',
    subtitle: '1988 • Marble Concierge Desk, Directory Board, Lounge & Express Elevator',
    district: 'downtown_district',
    floorTag: '1F',
    elevatorBuildingId: 'bld_chuo_tower',
    exteriorDoorPos: {
      x: 14,
      y: 0,
      z: -34.2
    },
    exteriorReturnPos: {
      x: 14,
      y: 0,
      z: -32.2
    },
    roomCenter: {
      x: -150,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 18,
      depth: 15,
      height: 5.4
    },
    spawnPos: {
      x: -150,
      y: 0,
      z: -239.2
    },
    exitDoorPos: {
      x: -150,
      y: 0,
      z: -237.8
    },
    wallColor: 0x1e293b,
    floorColor: 0x475569,
    accentColor: 0x42d9e8
  },
  int_office_floor: {
    id: 'int_office_floor',
    nameEn: 'Chuo Dai-Ichi Tower 15F Executive Offices',
    nameJp: '中央第一ビル 15階（都市設計＆商事オフィスフロア）',
    subtitle: '1988 • Drafting Tables, Retro PC Terminals, Conference Room & Skyline Windows',
    district: 'downtown_district',
    floorTag: '15F',
    elevatorBuildingId: 'bld_chuo_tower',
    exteriorDoorPos: {
      x: 14,
      y: 0,
      z: -34.2
    },
    exteriorReturnPos: {
      x: 14,
      y: 0,
      z: -32.2
    },
    roomCenter: {
      x: -112,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 18,
      depth: 15,
      height: 4.8
    },
    spawnPos: {
      x: -112,
      y: 0,
      z: -248.8
    },
    exitDoorPos: {
      x: -112,
      y: 0,
      z: -237.8
    },
    wallColor: 0xdbe4ee,
    floorColor: 0x3b4d63,
    accentColor: 0x38bdf8
  },
  int_office_rooftop: {
    id: 'int_office_rooftop',
    nameEn: 'Chuo Dai-Ichi Tower 30F Panorama Sky Deck',
    nameJp: '中央第一ビル 30階（最上階スカイデッキ展望台）',
    subtitle: '1988 • Open-Air 30th-Floor Observation Deck, Safety Railings & City Telescope',
    district: 'downtown_district',
    floorTag: '30F',
    elevatorBuildingId: 'bld_chuo_tower',
    isRooftopOpenAir: true,
    exteriorDoorPos: {
      x: 14,
      y: 0,
      z: -34.2
    },
    exteriorReturnPos: {
      x: 14,
      y: 0,
      z: -32.2
    },
    roomCenter: {
      x: -74,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 20,
      depth: 16,
      height: 4.2
    },
    spawnPos: {
      x: -74,
      y: 0,
      z: -248.8
    },
    exitDoorPos: {
      x: -74,
      y: 0,
      z: -237.3
    },
    wallColor: 0x24344d,
    floorColor: 0x526070,
    accentColor: 0xffb833
  },
  int_hotel_lobby: {
    id: 'int_hotel_lobby',
    nameEn: 'Hotel Grand Harukawa 1F Chandelier Lobby',
    nameJp: 'ホテル春川閣 1階（グランドロビー＆フロント）',
    subtitle: '1989 • Brass Reception Counter, Velvet Lounge, Bellhop & Guest Elevator',
    district: 'riverfront',
    floorTag: '1F',
    elevatorBuildingId: 'bld_grand_hotel',
    exteriorDoorPos: {
      x: 112,
      y: 0,
      z: -17.4
    },
    exteriorReturnPos: {
      x: 112,
      y: 0,
      z: -15.5
    },
    roomCenter: {
      x: -36,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 18,
      depth: 15,
      height: 5.4
    },
    spawnPos: {
      x: -36,
      y: 0,
      z: -239.2
    },
    exitDoorPos: {
      x: -36,
      y: 0,
      z: -237.8
    },
    wallColor: 0x3b2820,
    floorColor: 0x6e2b2b,
    accentColor: 0xffb833
  },
  int_hotel_suite: {
    id: 'int_hotel_suite',
    nameEn: 'Hotel Grand Harukawa 8F River-View Suite 801',
    nameJp: 'ホテル春川閣 8階（リバービュー特別客室・ドレッサー）',
    subtitle: '1989 • King Bed, Tatami Tea Alcove, River Window & Full-Length Wardrobe Mirror',
    district: 'riverfront',
    floorTag: '8F',
    elevatorBuildingId: 'bld_grand_hotel',
    exteriorDoorPos: {
      x: 112,
      y: 0,
      z: -17.4
    },
    exteriorReturnPos: {
      x: 112,
      y: 0,
      z: -15.5
    },
    roomCenter: {
      x: 2,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 16,
      depth: 14,
      height: 4.5
    },
    spawnPos: {
      x: 2,
      y: 0,
      z: -248.2
    },
    exitDoorPos: {
      x: 2,
      y: 0,
      z: -238.2
    },
    wallColor: 0xefe6d5,
    floorColor: 0x7c583b,
    accentColor: 0xe8a849
  },
  int_hotel_sky_lounge: {
    id: 'int_hotel_sky_lounge',
    nameEn: 'Hotel Grand Harukawa 18F Starlight Sky Lounge',
    nameJp: 'ホテル春川閣 18階（最上階スカイラウンジ＆展望レストラン）',
    subtitle: '1989 • Grand Piano Bar, Candlelit Window Tables & Riverfront Panorama Terrace',
    district: 'riverfront',
    floorTag: '18F',
    elevatorBuildingId: 'bld_grand_hotel',
    isRooftopOpenAir: true,
    exteriorDoorPos: {
      x: 112,
      y: 0,
      z: -17.4
    },
    exteriorReturnPos: {
      x: 112,
      y: 0,
      z: -15.5
    },
    roomCenter: {
      x: 40,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 19,
      depth: 15,
      height: 4.8
    },
    spawnPos: {
      x: 40,
      y: 0,
      z: -248.8
    },
    exitDoorPos: {
      x: 40,
      y: 0,
      z: -237.8
    },
    wallColor: 0x1d243b,
    floorColor: 0x3b2638,
    accentColor: 0xe04f8b
  },
  int_mall_fashion: {
    id: 'int_mall_fashion',
    nameEn: 'Chuo Plaza Mall 3F Kimono Salon & Fashion Floor',
    nameJp: '中央デパート 3階（呉服サロン・レトロブティック・試着室）',
    subtitle: '1988 • Yukata & Silk Kimono Displays, Retro Streetwear & Wardrobe Fitting Mirror',
    district: 'neon_district',
    floorTag: '3F',
    elevatorBuildingId: 'bld_chuo_mall',
    exteriorDoorPos: {
      x: 2,
      y: 0,
      z: 26.5
    },
    exteriorReturnPos: {
      x: 2,
      y: 0,
      z: 24.5
    },
    roomCenter: {
      x: 78,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 20,
      depth: 15,
      height: 5.0
    },
    spawnPos: {
      x: 78,
      y: 0,
      z: -248.8
    },
    exitDoorPos: {
      x: 78,
      y: 0,
      z: -237.8
    },
    wallColor: 0xf4ebe1,
    floorColor: 0x8c6d58,
    accentColor: 0xe04f8b
  },
  int_mall_rooftop: {
    id: 'int_mall_rooftop',
    nameEn: 'Chuo Plaza Mall RF Rooftop Sky Garden',
    nameJp: '中央デパート 屋上（スカイガーデン＆ファミリー広場）',
    subtitle: '1988 • Mini Ferris Wheel Arch, Coin Rides, Pergola Benches & Downtown View',
    district: 'neon_district',
    floorTag: 'RF',
    elevatorBuildingId: 'bld_chuo_mall',
    isRooftopOpenAir: true,
    exteriorDoorPos: {
      x: 2,
      y: 0,
      z: 26.5
    },
    exteriorReturnPos: {
      x: 2,
      y: 0,
      z: 24.5
    },
    roomCenter: {
      x: 118,
      y: 0,
      z: -245
    },
    roomSize: {
      width: 22,
      depth: 16,
      height: 4.4
    },
    spawnPos: {
      x: 118,
      y: 0,
      z: -249.0
    },
    exitDoorPos: {
      x: 118,
      y: 0,
      z: -237.3
    },
    wallColor: 0x2c4a3e,
    floorColor: 0x4d6b53,
    accentColor: 0x42d9e8
  }
};
export const SEATS = [{
  id: 'seat_kissaten_booth_1',
  label: 'Kissaten Velvet Window Booth',
  labelJp: '純喫茶・窓際のベルベット席',
  position: {
    x: -164.8,
    y: 0.45,
    z: -212.0
  },
  dismountPos: {
    x: -162.8,
    y: 0,
    z: -212.0
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_kissaten'
}, {
  id: 'seat_kissaten_booth_2',
  label: 'Kissaten Group Lounge Sofa',
  labelJp: '純喫茶・グループラウンジソファ',
  position: {
    x: -164.8,
    y: 0.45,
    z: -207.5
  },
  dismountPos: {
    x: -162.8,
    y: 0,
    z: -207.5
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_kissaten'
}, {
  id: 'seat_kissaten_counter',
  label: 'Kissaten Siphon Counter Stool',
  labelJp: '純喫茶・カウンター席',
  position: {
    x: -156.8,
    y: 0.5,
    z: -211.0
  },
  dismountPos: {
    x: -158.4,
    y: 0,
    z: -211.0
  },
  facingYaw: -Math.PI / 2,
  interiorId: 'int_kissaten'
}, {
  id: 'seat_ramen_stool_1',
  label: 'Ramen Tatsu Counter Stool #1',
  labelJp: 'ラーメン龍・赤カウンター席1',
  position: {
    x: -127.2,
    y: 0.48,
    z: -210.5
  },
  dismountPos: {
    x: -127.2,
    y: 0,
    z: -208.8
  },
  facingYaw: Math.PI,
  interiorId: 'int_ramen'
}, {
  id: 'seat_ramen_stool_2',
  label: 'Ramen Tatsu Counter Stool #2',
  labelJp: 'ラーメン龍・赤カウンター席2',
  position: {
    x: -124.8,
    y: 0.48,
    z: -210.5
  },
  dismountPos: {
    x: -124.8,
    y: 0,
    z: -208.8
  },
  facingYaw: Math.PI,
  interiorId: 'int_ramen'
}, {
  id: 'seat_record_armchair',
  label: 'Listening Booth Vintage Armchair',
  labelJp: '試聴コーナーの革張りチェア',
  position: {
    x: -59.2,
    y: 0.45,
    z: -212.0
  },
  dismountPos: {
    x: -57.5,
    y: 0,
    z: -211.5
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_record_shop'
}, {
  id: 'seat_arcade_stool_1',
  label: 'OutRun CRT Cabinet Stool',
  labelJp: '筐体前のゲームスツール',
  position: {
    x: -23.5,
    y: 0.46,
    z: -212.0
  },
  dismountPos: {
    x: -23.5,
    y: 0,
    z: -210.2
  },
  facingYaw: Math.PI,
  interiorId: 'int_arcade'
}, {
  id: 'seat_house_kotatsu_1',
  label: 'Kotatsu Tatami Cushion (Zabuton)',
  labelJp: '居間・こたつの座布団',
  position: {
    x: 13.5,
    y: 0.28,
    z: -210.2
  },
  dismountPos: {
    x: 11.8,
    y: 0,
    z: -209.5
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_residential_house'
}, {
  id: 'seat_apartment_sofa',
  label: 'Apartment 204 Window Sofa',
  labelJp: '204号室・バルコニー窓際のソファ',
  position: {
    x: -197.8,
    y: 0.45,
    z: -210.5
  },
  dismountPos: {
    x: -196.0,
    y: 0,
    z: -210.5
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_apartment'
}, {
  id: 'seat_mall_bench_1',
  label: 'Mall Fountain & Food Court Seat',
  labelJp: 'モール噴水広場・フードコート席',
  position: {
    x: 47.5,
    y: 0.46,
    z: -209.5
  },
  dismountPos: {
    x: 49.2,
    y: 0,
    z: -209.5
  },
  facingYaw: -Math.PI / 2,
  interiorId: 'int_shopping_mall'
}, {
  id: 'seat_station_waiting_1',
  label: 'Station Concourse Waiting Bench',
  labelJp: '待合室のロングベンチ',
  position: {
    x: 85.5,
    y: 0.46,
    z: -209.8
  },
  dismountPos: {
    x: 87.2,
    y: 0,
    z: -209.8
  },
  facingYaw: -Math.PI / 2,
  interiorId: 'int_station_concourse'
}, {
  id: 'seat_school_desk_1',
  label: 'Classroom Window Student Desk',
  labelJp: '教室・窓際の生徒机',
  position: {
    x: 159.5,
    y: 0.46,
    z: -210.5
  },
  dismountPos: {
    x: 159.5,
    y: 0,
    z: -208.8
  },
  facingYaw: Math.PI,
  interiorId: 'int_school'
}, {
  id: 'seat_shrine_bench',
  label: 'Shrine Courtyard Wooden Bench',
  labelJp: '神社境内の縁台',
  position: {
    x: 192.5,
    y: 0.45,
    z: -209.5
  },
  dismountPos: {
    x: 194.2,
    y: 0,
    z: -209.5
  },
  facingYaw: -Math.PI / 2,
  interiorId: 'int_shrine_hall'
}, {
  id: 'seat_office_lobby_sofa',
  label: 'Chuo Tower 1F Executive Leather Sofa',
  labelJp: '第一ビル1階・ロビー革張りソファ',
  position: {
    x: -155.2,
    y: 0.46,
    z: -244.0
  },
  dismountPos: {
    x: -153.2,
    y: 0,
    z: -244.0
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_office_lobby'
}, {
  id: 'seat_office_15f_chair',
  label: '15F Architect Drafting & Terminal Chair',
  labelJp: '15階・都市設計デスクチェア',
  position: {
    x: -108.5,
    y: 0.46,
    z: -244.5
  },
  dismountPos: {
    x: -108.5,
    y: 0,
    z: -242.8
  },
  facingYaw: Math.PI,
  interiorId: 'int_office_floor'
}, {
  id: 'seat_office_rooftop_bench',
  label: '30F Sky Deck Panorama Bench',
  labelJp: '30階スカイデッキ・展望ベンチ',
  position: {
    x: -78.5,
    y: 0.46,
    z: -243.5
  },
  dismountPos: {
    x: -76.5,
    y: 0,
    z: -243.5
  },
  facingYaw: Math.PI,
  interiorId: 'int_office_rooftop'
}, {
  id: 'seat_hotel_lobby_lounge',
  label: 'Hotel Grand Harukawa 1F Velvet Armchair',
  labelJp: 'ホテル1階・シャンデリアラウンジ席',
  position: {
    x: -41.0,
    y: 0.46,
    z: -244.0
  },
  dismountPos: {
    x: -39.0,
    y: 0,
    z: -244.0
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_hotel_lobby'
}, {
  id: 'seat_hotel_suite_chair',
  label: 'Suite 801 River-View Window Lounge Chair',
  labelJp: '客室801・リバービュー窓際チェア',
  position: {
    x: -2.2,
    y: 0.46,
    z: -246.5
  },
  dismountPos: {
    x: -0.5,
    y: 0,
    z: -245.5
  },
  facingYaw: Math.PI,
  interiorId: 'int_hotel_suite'
}, {
  id: 'seat_hotel_sky_table',
  label: '18F Starlight Sky Lounge Window Table',
  labelJp: '18階スカイラウンジ・夜景ディナー席',
  position: {
    x: 44.5,
    y: 0.48,
    z: -245.0
  },
  dismountPos: {
    x: 42.5,
    y: 0,
    z: -245.0
  },
  facingYaw: Math.PI,
  interiorId: 'int_hotel_sky_lounge'
}, {
  id: 'seat_mall_3f_bench',
  label: 'Chuo Mall 3F Kimono Salon Velvet Bench',
  labelJp: 'デパート3階・呉服サロン長椅子',
  position: {
    x: 73.5,
    y: 0.46,
    z: -244.0
  },
  dismountPos: {
    x: 75.2,
    y: 0,
    z: -244.0
  },
  facingYaw: Math.PI / 2,
  interiorId: 'int_mall_fashion'
}, {
  id: 'seat_mall_rooftop_bench',
  label: 'Chuo Mall RF Sky Garden Pergola Bench',
  labelJp: 'デパート屋上・スカイガーデンベンチ',
  position: {
    x: 122.5,
    y: 0.46,
    z: -244.0
  },
  dismountPos: {
    x: 120.5,
    y: 0,
    z: -244.0
  },
  facingYaw: -Math.PI / 2,
  interiorId: 'int_mall_rooftop'
}, {
  id: 'seat_shotengai_bench',
  label: 'Shotengai Shopping Arcade Bench',
  labelJp: '商店街アーケードの休憩ベンチ',
  position: {
    x: -88.0,
    y: 0.45,
    z: 4.8
  },
  dismountPos: {
    x: -88.0,
    y: 0,
    z: 3.2
  },
  facingYaw: Math.PI,
  interiorId: null
}, {
  id: 'seat_showa_cafe_terrace',
  label: 'Kissaten Kohaku Terrace Chair',
  labelJp: '純喫茶・琥珀のテラス席',
  position: {
    x: -48.2,
    y: 0.45,
    z: 6.2
  },
  dismountPos: {
    x: -48.2,
    y: 0,
    z: 4.8
  },
  facingYaw: Math.PI,
  interiorId: null
}, {
  id: 'seat_park_bench',
  label: 'Himawari Residential Park Bench',
  labelJp: 'ひまわり公園の木製ベンチ',
  position: {
    x: 12.0,
    y: 0.45,
    z: 58.0
  },
  dismountPos: {
    x: 12.0,
    y: 0,
    z: 56.2
  },
  facingYaw: Math.PI,
  interiorId: null
}, {
  id: 'seat_hilltop_bench',
  label: 'Takamiyama Hilltop Panorama Bench',
  labelJp: '高見山展望台のパノラマベンチ',
  position: {
    x: -102.0,
    y: 14.45,
    z: -86.0
  },
  dismountPos: {
    x: -102.0,
    y: 14.0,
    z: -88.0
  },
  facingYaw: 0,
  interiorId: null
}, {
  id: 'seat_station_platform_bench',
  label: 'Harukawa Platform Wooden Bench',
  labelJp: '春川駅ホームのベンチ',
  position: {
    x: 39.5,
    y: 0.95,
    z: -18.8
  },
  dismountPos: {
    x: 39.5,
    y: 0.55,
    z: -17.4
  },
  facingYaw: Math.PI,
  interiorId: null
}, {
  id: 'seat_riverside_willow_bench',
  label: 'Harukawa Willow Embankment Bench',
  labelJp: '春川河川敷・柳のベンチ',
  position: {
    x: 60.8,
    y: 0.48,
    z: 13.6
  },
  dismountPos: {
    x: 59.2,
    y: 0,
    z: 13.6
  },
  facingYaw: -Math.PI / 2,
  interiorId: null
}, {
  id: 'seat_promenade_bench',
  label: 'East Waterfront Promenade Bench',
  labelJp: '東岸プロムナードの展望ベンチ',
  position: {
    x: 96.5,
    y: 0.48,
    z: -8.0
  },
  dismountPos: {
    x: 98.2,
    y: 0,
    z: -8.0
  },
  facingYaw: Math.PI / 2,
  interiorId: null
}];
export const TRAIN_STATIONS = [{
  id: 'st_fuji',
  nameEn: 'Fuji-Sanroku Lake Station (Town 3)',
  nameJp: '富士山麓・河口湖駅（第3都市）',
  district: 'fuji_lake_town',
  trackX: -460,
  trackZ: -21.5,
  platformPos: {
    x: -460,
    y: 0.55,
    z: -18.2
  },
  description: 'Western terminus serving Mount Fuji, Chureito Pagoda, and Fujiyoshida Lake Town.'
}, {
  id: 'st_hilltop_foot',
  nameEn: 'Takamiyama-guchi Station',
  nameJp: '高見山口駅（展望台登山口）',
  district: 'hilltop_viewpoint',
  trackX: -132,
  trackZ: -21.5,
  platformPos: {
    x: -132,
    y: 0.55,
    z: -18.2
  },
  description: 'Station at the foot of the Takamiyama Hilltop trail and scenic mountain road.'
}, {
  id: 'st_showa',
  nameEn: 'Showa-mae Station',
  nameJp: '昭和前駅（すずらん商店街口）',
  district: 'showa_old_town',
  trackX: -82,
  trackZ: -21.5,
  platformPos: {
    x: -82,
    y: 0.55,
    z: -18.2
  },
  description: 'Serving the 1978 Covered Shotengai Arcade, Bakery, Kissaten Kohaku, and Inari Shrine.'
}, {
  id: 'st_chuo',
  nameEn: 'Chuo Commercial Station',
  nameJp: '中央ネオン駅（商業・学園口）',
  district: 'neon_district',
  trackX: -2,
  trackZ: -21.5,
  platformPos: {
    x: -2,
    y: 0.55,
    z: -18.2
  },
  description: 'Central hub linking Downtown High-Rise Towers, the Entertainment District, Commercial Supercenter, and Residential Colony.'
}, {
  id: 'st_harukawa',
  nameEn: 'Harukawa Riverside Station',
  nameJp: '春川駅（河川敷・東岸口）',
  district: 'harukawa',
  trackX: 36,
  trackZ: -21.5,
  platformPos: {
    x: 36,
    y: 0.55,
    z: -18.2
  },
  description: 'Station adjacent to the Grand Station Concourse, Rotary Plaza, 24H Konbini, and Riverfront Bridges.'
}, {
  id: 'st_saitama',
  nameEn: 'Saitama-Shintoshin Vice Station (Town 2)',
  nameJp: 'さいたま新都心・ヴァイス駅（第2都市）',
  district: 'saitama_metropolis',
  trackX: 460,
  trackZ: -21.5,
  platformPos: {
    x: 460,
    y: 0.55,
    z: -18.2
  },
  description: 'Eastern express terminus in Saitama-Shintoshin Vice Metropolis near the 85m Skyscrapers, Heliport, Tank Depot, and Vice Bay Marina.'
}];
export const RADIO_TRACKS = [{
  id: 'saitama_midnight_blues',
  titleEn: "80s Saitama Midnight Blues (Sing-Along)",
  titleJp: '80年代・さいたま真夜中ブルース（歌詞付）',
  mood: '1986 Saitama Blues • Soulful Bent Guitar, Harmonica & Sing-Along Vocals',
  bpm: 96,
  chords: [[220.0, 261.63, 329.63, 392.0], [293.66, 349.23, 440.0, 523.25], [220.0, 261.63, 329.63, 392.0], [164.81, 207.65, 246.94, 293.66]],
  bassNotes: [110.0, 146.83, 110.0, 82.41],
  melodyNotes: [440.0, 523.25, 587.33, 622.25, 587.33, 523.25, 440.0, 392.0],
  leadWave: 'sawtooth',
  padWave: 'triangle',
  lyrics: ['🎤 "Cruisin\' down Route 17 through the Saitama neon rain..." 「国道17号・ネオンの雨を駆け抜けて」', '🎤 "Omiya smoky blues guitar哭くよ (crying in the midnight lane)..."', '🎤 "Sing it loud: Oh Saitama Blues, keep my 86 engine warm tonight!"', '🎤 "From Natsukage bridge to Shintoshin towers, chasing the amber light ♪"']
}, {
  id: 'omiya_neon_rain_blues',
  titleEn: "90s Omiya Neon Rain Blues (Sing-Along)",
  titleJp: '90年代・大宮ネオン雨情ブルース（歌詞付）',
  mood: '1991 Slow Blues Ballad • Warm Saxophone, Rhodes & Sing-Along Chorus',
  bpm: 86,
  chords: [[196.0, 233.08, 293.66, 349.23], [261.63, 311.13, 392.0, 466.16], [196.0, 233.08, 293.66, 349.23], [146.83, 185.0, 220.0, 261.63]],
  bassNotes: [98.0, 130.81, 98.0, 73.42],
  melodyNotes: [392.0, 466.16, 523.25, 554.37, 523.25, 466.16, 392.0, 369.99],
  leadWave: 'triangle',
  padWave: 'sine',
  lyrics: ['🎤 "Pour another glass of amber whiskey at the Omiya station bar..." 「大宮駅の片隅でグラスを傾けて」', '🎤 "90s Saitama Blues on the jukebox, wishing on a neon star..."', '🎤 "Sing with me: Rain falls on the tracks, but our song never fades away!"', '🎤 "Mount Fuji waiting in the west at the break of a brand new day ♪"']
}, {
  id: 'vice_bay_86_anthem',
  titleEn: '1986 Vice Bay & Saitama Highway Anthem',
  titleJp: '86年・ヴァイス湾岸＆さいたまハイウェイ',
  mood: '1986 Vice Synth-Blues Rock • Overdriven Lead & Slap Bass',
  bpm: 126,
  chords: [[220.0, 261.63, 329.63, 440.0], [174.61, 220.0, 261.63, 349.23], [196.0, 246.94, 293.66, 392.0], [164.81, 207.65, 246.94, 329.63]],
  bassNotes: [110.0, 87.31, 98.0, 82.41],
  melodyNotes: [440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88],
  leadWave: 'sawtooth',
  padWave: 'triangle',
  lyrics: ['🎤 "Palm trees and neon towers reflecting on the Vice Bay tide!" 「ヤシの木と摩天楼が湾岸に映る夜」', '🎤 "Type CAR or HELI, hit the turbo boost and take the midnight ride!"', '🎤 "Sing along: Speeding past 200 km/h under the magenta sky!"', '🎤 "Three towns connected as the helicopters fly ♪"']
}, {
  id: 'fuji_highway_ballad',
  titleEn: 'Mount Fuji Twilight Soul Blues',
  titleJp: '富士夕景・ソウルブルースバラード',
  mood: '1989 Sunset Soul Blues • Harmonica & Warm Electric Piano',
  bpm: 92,
  chords: [[261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 349.23], [196.0, 246.94, 293.66, 349.23]],
  bassNotes: [130.81, 110.0, 87.31, 98.0],
  melodyNotes: [523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25],
  leadWave: 'triangle',
  padWave: 'sine',
  lyrics: ['🎤 "White snow on Mount Fuji glowing crimson in the evening sun..." 「夕陽に染まる富士の白雪を見上げて」', '🎤 "From Lake Ashi pagoda to Natsukage, where the rivers run..."', '🎤 "Sing it out: Hold onto the memories of 1989!"', '🎤 "Building our railway tracks across the horizon line ♪"']
}, {
  id: 'city_pop_night_drive',
  titleEn: 'City Pop Night Drive',
  titleJp: 'シティポップ・ナイトドライブ',
  mood: '1984 Midnight Highway • Electric Piano & Slap Bass',
  bpm: 112,
  chords: [[261.63, 329.63, 392.0, 493.88], [246.94, 311.13, 369.99, 440.0], [220.0, 261.63, 329.63, 392.0], [196.0, 246.94, 293.66, 349.23]],
  bassNotes: [130.81, 123.47, 110.0, 98.0],
  melodyNotes: [523.25, 659.25, 783.99, 739.99, 659.25, 587.33, 523.25, 493.88],
  leadWave: 'triangle',
  padWave: 'sine',
  lyrics: ['🎤 "Plastic love & cassette tapes spinning on the dashboard deck..."', '🎤 "Green highway signs flashing past the bayshore..."']
}, {
  id: 'high_energy_street_drive',
  titleEn: 'High-Energy Street Drive',
  titleJp: '首都高ストリート・ドライブ',
  mood: '1988 Wangan Synth-Rock • Driving Bass & Lead',
  bpm: 138,
  chords: [[220.0, 261.63, 329.63, 440.0], [174.61, 220.0, 261.63, 349.23], [196.0, 246.94, 293.66, 392.0], [164.81, 207.65, 246.94, 329.63]],
  bassNotes: [110.0, 87.31, 98.0, 82.41],
  melodyNotes: [440.0, 523.25, 659.25, 880.0, 783.99, 659.25, 587.33, 659.25],
  leadWave: 'sawtooth',
  padWave: 'triangle',
  lyrics: ['🎤 "Redline on the Wangan loop, pop-up headlights in the night!"', '🎤 "Shifting gears from Old Town to SaitamaShintoshin!"']
}, {
  id: 'last_train_home',
  titleEn: 'Last Train Home',
  titleJp: '終電の窓辺から',
  mood: '1991 Commuter Twilight • Dreamy Pads & Gentle Keys',
  bpm: 84,
  chords: [[293.66, 349.23, 440.0, 523.25], [196.0, 246.94, 329.63, 392.0], [261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 440.0]],
  bassNotes: [146.83, 98.0, 130.81, 110.0],
  melodyNotes: [587.33, 523.25, 440.0, 392.0, 523.25, 493.88, 440.0, 329.63],
  leadWave: 'sine',
  padWave: 'sine',
  lyrics: ['🎤 "Clickety-clack over the iron bridge on the last train home..."', '🎤 "Six stations glowing softly under the starry sky..."']
}, {
  id: 'arcade_fever',
  titleEn: 'Arcade Fever',
  titleJp: '星光ゲーセン・フィーバー',
  mood: '1986 16-Bit FM Chiptune • Upbeat Synth Groove',
  bpm: 132,
  chords: [[329.63, 392.0, 493.88, 587.33], [261.63, 329.63, 392.0, 493.88], [293.66, 369.99, 440.0, 587.33], [246.94, 311.13, 369.99, 493.88]],
  bassNotes: [164.81, 130.81, 146.83, 123.47],
  melodyNotes: [659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33, 739.99],
  leadWave: 'square',
  padWave: 'triangle',
  lyrics: ['🎤 "100-yen coin in the slot, high score glowing on the CRT!"']
}, {
  id: 'rainy_kissaten',
  titleEn: 'Rainy Kissaten',
  titleJp: '雨の純喫茶・琥珀',
  mood: '1979 Siphon Coffee Jazz • Warm Rhodes & Rain',
  bpm: 78,
  chords: [[174.61, 220.0, 261.63, 329.63], [164.81, 207.65, 246.94, 311.13], [146.83, 174.61, 220.0, 261.63], [130.81, 164.81, 196.0, 233.08]],
  bassNotes: [87.31, 110.0, 73.42, 98.0],
  melodyNotes: [349.23, 440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 329.63],
  leadWave: 'sine',
  padWave: 'triangle',
  lyrics: ['🎤 "Siphon coffee bubbling warm while raindrops tap the windowpane..."']
}, {
  id: 'summer_riverside',
  titleEn: 'Summer Riverside',
  titleJp: '春川夕涼み',
  mood: '1984 Acoustic & Analog Synth • Peaceful Evening',
  bpm: 92,
  chords: [[196.0, 246.94, 293.66, 369.99], [164.81, 196.0, 246.94, 293.66], [130.81, 164.81, 196.0, 246.94], [146.83, 185.0, 220.0, 293.66]],
  bassNotes: [98.0, 82.41, 130.81, 146.83],
  melodyNotes: [392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0],
  leadWave: 'triangle',
  padWave: 'sine',
  lyrics: ['🎤 "Evening breeze along the Harukawa river embankment..."']
}];
export const WORLD_ACTIVITIES = [{
  id: 'act_vending_drink',
  label: 'Retro Beverage Machine',
  labelJp: 'レトロ自販機コーナー',
  actionText: 'Buy Hot Georgia Coffee / Melon Soda',
  position: {
    x: 4.0,
    y: 0,
    z: -13.5
  },
  interiorId: null,
  toastMessage: 'Clunk! Bought a warm canned coffee & chilled melon cream soda (¥100).',
  dialogueTitle: '1986 Canned Coffee & Melon Soda',
  dialogueJp: 'あたたかい缶コーヒーとクリームソーダ',
  dialogueText: 'A heavy steel can tumbles into the pickup slot with a satisfying clunk. The warm tin warms your fingers as neon reflections shimmer across the wet asphalt.'
}, {
  id: 'act_kissaten_order',
  label: 'Kissaten Kohaku Siphon Counter',
  labelJp: '純喫茶・琥珀のサイフォンカウンター',
  actionText: 'Order Siphon Coffee & Thick Toast',
  position: {
    x: -155.5,
    y: 0,
    z: -211.0
  },
  interiorId: 'int_kissaten',
  toastMessage: 'Served Amber Blend Siphon Coffee & Buttered Thick Toast!',
  dialogueTitle: 'Kissaten Kohaku Specialties',
  dialogueJp: '琥珀ブレンドと厚切りバタートースト',
  dialogueText: 'Aoi pours freshly brewed siphon coffee into a bone-china cup alongside golden buttered toast and an emerald-green melon cream soda topped with a maraschino cherry.',
  memoryToUnlock: 'mem_kissaten'
}, {
  id: 'act_ramen_order',
  label: 'Ramen Tatsu Steam Counter',
  labelJp: 'ラーメン龍の注文カウンター',
  actionText: 'Order Midnight Char-Siu Shoyu Ramen',
  position: {
    x: -125.0,
    y: 0,
    z: -212.2
  },
  interiorId: 'int_ramen',
  toastMessage: 'Steaming Bowl of Midnight Char-Siu Shoyu Ramen served!',
  dialogueTitle: 'Midnight Shoyu Ramen',
  dialogueJp: '特製チャーシュー醤油ラーメン',
  dialogueText: 'Chef Taro slides a porcelain dragon-patterned bowl across the red counter: springy noodles in rich amber shoyu broth, roasted char-siu pork, bamboo shoots, nori, and narutomaki.',
  memoryToUnlock: 'mem_neon_alley'
}, {
  id: 'act_record_browse',
  label: 'City Pop & Folk Vinyl Crates',
  labelJp: 'シティポップ＆フォークLP棚',
  actionText: 'Browse Rare 1970s–80s Vinyl Records',
  position: {
    x: -52.5,
    y: 0,
    z: -211.5
  },
  interiorId: 'int_record_shop',
  toastMessage: 'Sampled the 1982 Amber Twilight City Pop LP on the store turntable ♪',
  dialogueTitle: 'Tasogare Records Listening Corner',
  dialogueJp: '黄昏レコード・試聴コーナー',
  dialogueText: 'Flipping through cedar crates of original Japanese pressings with obi strips intact: "Amber Twilight \'82", "Showa Folk Anthology", and "Midnight Bayshore Highway".',
  memoryToUnlock: 'mem_vinyl_crates',
  completesSideQuestId: 'sq_special_record'
}, {
  id: 'act_arcade_play',
  label: '1986 "Wangan OutRunner" Cabinet',
  labelJp: '体感レーシング筐体「湾岸ランナー86」',
  actionText: 'Play Retro Highway Arcade Minigame (100 Yen)',
  position: {
    x: -20.0,
    y: 0,
    z: -213.2
  },
  interiorId: 'int_arcade',
  toastMessage: 'Launched 1986 Wangan OutRunner CRT Arcade Minigame!',
  dialogueTitle: 'Wangan OutRunner 1986 — Playable Cabinet!',
  dialogueJp: '100円玉投入！ハイスコア挑戦！',
  dialogueText: 'You drop a 100-yen coin into the slot and grip the steering wheel. Steer left and right to dodge midnight highway traffic and set a new Starlight Game Center record!',
  memoryToUnlock: 'mem_neon_alley',
  opensArcadeGame: true
}, {
  id: 'act_konbini_oden',
  label: 'Harukawa Mart Oden & Magazine Counter',
  labelJp: 'おでん鍋と週刊マンガ棚',
  actionText: 'Buy Hot Daikon Oden & Read 1992 Magazine',
  position: {
    x: -87.5,
    y: 0,
    z: -212.0
  },
  interiorId: 'int_konbini',
  toastMessage: 'Bought simmering Daikon & Konjac Oden and browsed weekly manga!',
  dialogueTitle: 'Late-Night Konbini Warmth',
  dialogueJp: '深夜コンビニのおでんと立ち読み',
  dialogueText: 'Dashi broth steams gently in the stainless-steel oden pot beside the register while fluorescent tubes hum overhead—a timeless 1992 convenience store ritual.'
}, {
  id: 'act_house_album',
  label: 'Mizuno Family Photo Album & CRT TV',
  labelJp: '家族のアルバムとブラウン管テレビ',
  actionText: 'Inspect Living Room, Kitchen & Bedroom',
  position: {
    x: 17.5,
    y: 0,
    z: -212.5
  },
  interiorId: 'int_residential_house',
  toastMessage: 'Unlocked Memory: "Tatami Summer Afternoons"!',
  dialogueTitle: 'Summer Afternoon on Tatami',
  dialogueJp: '畳の上の夏休みと扇風機の風',
  dialogueText: 'A blue electric fan oscillates gently beside the kotatsu while barley tea cools in the kitchen. On the shelf sits a linen-bound photo album of fireworks over the Harukawa bridge.',
  memoryToUnlock: 'mem_tatami_summer'
}, {
  id: 'act_apartment_balcony',
  label: 'Apartment 204 Balcony Window & Stereo Desk',
  labelJp: '団地204号室・出窓バルコニーとミニコンポ',
  actionText: 'Look Out Balcony Window & Play Mini-Stereo',
  position: {
    x: -195.0,
    y: 0,
    z: -214.0
  },
  interiorId: 'int_apartment',
  toastMessage: 'Opened the Apartment 204 balcony window overlooking Minami Residential Colony!',
  dialogueTitle: 'Minami Danchi Apartment 204 — Balcony Breeze',
  dialogueJp: '団地二階のベランダと夕暮れの風',
  dialogueText: 'From the second-floor apartment window, you can see bicycles lined up along the residential lane and children playing near the concrete pipes in Himawari Park while FM city-pop plays softly from the desk stereo.',
  memoryToUnlock: 'mem_tatami_summer'
}, {
  id: 'act_mall_showcase',
  label: 'Chuo Mall Escalator, Boutiques & Food Court',
  labelJp: '中央デパート・オーディオ売場＆フードコート',
  actionText: 'Browse 1988 Walkman Showcase & Food Court',
  position: {
    x: 55.5,
    y: 0,
    z: -213.0
  },
  interiorId: 'int_shopping_mall',
  toastMessage: 'Inspected the 1988 Auto-Reverse Walkman & Bubble-Era Atrium!',
  dialogueTitle: '1988 Department Store Showcase',
  dialogueJp: '昭和63年・デパートの輝き',
  dialogueText: 'Glass display cases gleam with brushed-metal portable cassette players, twin-deck boomboxes, and pastel weekend jackets beside the central elevator and food court.',
  memoryToUnlock: 'mem_mall_plaza'
}, {
  id: 'act_station_departure_board',
  label: 'Harukawa Line Flap Departure Board & Ticket Gate',
  labelJp: '春川駅・反転フラップ発車標と改札案内',
  actionText: 'Inspect Station Departure Board & Timetable',
  position: {
    x: 93.2,
    y: 0,
    z: -212.5
  },
  interiorId: 'int_station_concourse',
  toastMessage: 'Checked Harukawa Line Departure Board: Trains running to all 6 stations across 3 towns!',
  dialogueTitle: 'Harukawa Commuter Line — Split-Flap Departure Board',
  dialogueJp: 'パタパタ発車標・三都市連絡線案内',
  dialogueText: 'The mechanical split-flap board clatters into place: "EXPRESS — Connecting Fuji-Sanroku, Takamiyama-guchi, Showa-mae, Chuo, Harukawa & Saitama-Shintoshin!"'
}, {
  id: 'act_supermarket_shop',
  label: 'Daikoku Supermarket Checkout & Basket Counter',
  labelJp: '大黒屋スーパー・買い物カゴとレジ',
  actionText: 'Shop for Evening Groceries & Choco-bi Snacks',
  position: {
    x: 129.0,
    y: 0,
    z: -211.5
  },
  interiorId: 'int_supermarket',
  toastMessage: 'Filled red shopping basket with Choco-bi star snacks, curry roux & cold Ramune!',
  dialogueTitle: 'Evening Bargain Time at Daikoku Supermarket',
  dialogueJp: '夕方のタイムセールとお買い物',
  dialogueText: 'Under cheerful supermarket jingles, shoppers pick up half-price croquettes, boxed curry roux, fresh tangerines, and star-shaped chocolate snacks as the cashier rings up the register.',
  memoryToUnlock: 'mem_supermarket_evening'
}, {
  id: 'act_school_chalkboard',
  label: 'Class 3-B Chalkboard & Teacher Podium',
  labelJp: '三年B組・黒板と教壇',
  actionText: 'Read Classroom Chalkboard & Ring School Chime',
  position: {
    x: 162.0,
    y: 0,
    z: -214.2
  },
  interiorId: 'int_school',
  toastMessage: 'Unlocked Memory: "After-School Chalk Dust & Sunset Track"!',
  dialogueTitle: 'Natsukage Municipal School — Class 3-B',
  dialogueJp: '放課後の教室と夕焼けチャイム',
  dialogueText: 'Sunlight slants across the rows of scarred wooden desks onto the green blackboard: "Summer Vacation Homework Due Sept 1 — Cleaning Duty: Group 4." Outside the window, students practice on the schoolyard track.',
  memoryToUnlock: 'mem_school_sunset'
}, {
  id: 'act_shrine_hall_pray',
  label: 'Inari Sacred Prayer Altar & Offering Box',
  labelJp: '稲荷神社拝殿・本坪鈴と賽銭箱',
  actionText: 'Ring Sacred Bell & Pray at Shrine Altar',
  position: {
    x: 196.0,
    y: 0,
    z: -214.0
  },
  interiorId: 'int_shrine_hall',
  toastMessage: 'Rang the sacred bronze bell at Inari Prayer Hall — Side Quest & Memory Unlocked!',
  dialogueTitle: 'Inari Shrine Inner Sanctuary',
  dialogueJp: '拝殿の鈴緒と灯籠の灯り',
  dialogueText: 'Inside the cedar-scented prayer hall, paper lanterns cast a tranquil amber glow across the braided shimenawa rope as a forgotten memory of the 1975 autumn lantern festival awakens.',
  memoryToUnlock: 'mem_shrine_lanterns',
  completesSideQuestId: 'sq_shrine_memory'
}, {
  id: 'act_shrine_omikuji',
  label: 'Inari Shrine Exterior Offering Box',
  labelJp: '稲荷神社の賽銭箱とおみくじ',
  actionText: 'Clap Twice & Draw Omikuji Fortune',
  position: {
    x: -66.5,
    y: 0,
    z: -7.2
  },
  interiorId: null,
  toastMessage: 'Drew Omikuji Fortune: DAI-KICHI (Great Blessing 大吉)!',
  dialogueTitle: 'Inari Shrine Omikuji — Great Blessing (大吉)',
  dialogueJp: '二礼二拍手一礼・おみくじ「大吉」',
  dialogueText: 'You toss a 5-yen brass coin into the wooden offering box, bow twice, clap twice, and draw a paper fortune slip: "Dai-Kichi (大吉) — That which was lost by the river shall soon return with music."',
  memoryToUnlock: 'mem_shrine_lanterns',
  completesSideQuestId: 'sq_shrine_memory'
}, {
  id: 'act_bakery_crate',
  label: 'Misplaced Suzuran Bakery Delivery Crate',
  labelJp: '昭和前駅・すずらんベーカリーの配達木箱',
  actionText: 'Recover Missing Melon-Pan Delivery Crate',
  position: {
    x: -79.5,
    y: 0.55,
    z: -17.0
  },
  interiorId: null,
  toastMessage: 'Recovered Suzuran Bakery’s Missing Melon-Pan Crate! Side Quest Complete!',
  dialogueTitle: 'Recovered: Suzuran Bakery Delivery Crate',
  dialogueJp: '焼きたてメロンパンと牛乳パンの木箱を発見！',
  dialogueText: 'Tucked beside the Showa-mae Station platform bench is the wooden crate stamped "SUZURAN BAKERY — FRAGILE PASTRIES". You return the warm melon-pan crate to Hana Kimura in the Covered Shotengai!',
  memoryToUnlock: 'mem_bakery_warmth',
  completesSideQuestId: 'sq_bakery_delivery'
}, {
  id: 'act_river_fishing',
  label: 'Harukawa Bamboo Fishing Spot',
  labelJp: '春川の釣り桟橋',
  actionText: 'Cast Bamboo Fishing Rod into the River',
  position: {
    x: 61.5,
    y: 0,
    z: -16.0
  },
  interiorId: null,
  toastMessage: 'Caught a silver Ayu (Sweetfish 鮎) in the clear Harukawa current!',
  dialogueTitle: 'Harukawa Riverside Angling',
  dialogueJp: '春川の清流と鮎釣り',
  dialogueText: 'Dragonflies skim the rippling water as your red float dips beneath the surface. You reel in a gleaming silver ayu sweetfish before releasing it back into the golden current.',
  memoryToUnlock: 'mem_river_promenade'
}, {
  id: 'act_hilltop_viewpoint',
  label: 'Takamiyama Hilltop Observation Deck & Binoculars',
  labelJp: '高見山展望台・市街一望双眼鏡',
  actionText: 'Admire City Panorama & Take Viewpoint Photo',
  position: {
    x: -105.0,
    y: 14.0,
    z: -86.0
  },
  interiorId: null,
  toastMessage: 'Panoramic View Unlocked! Overlooking all 3 Towns and Mount Fuji!',
  dialogueTitle: 'Takamiyama Summit — Panorama of Natsukage, Saitama & Mount Fuji',
  dialogueJp: '高見山山頂から望む三都市と富士山のパノラマ',
  dialogueText: 'From the hilltop railing, the entire connected world unfolds: Natsukage Central Town below, the towering neon skyscrapers of Saitama-Shintoshin in the east, and snow-crowned Mount Fuji rising in the west.',
  memoryToUnlock: 'mem_hilltop_panorama',
  triggersPanoramaCamera: true
}, {
  id: 'act_office_15f_blueprint',
  label: '15F Natsukage Urban Planning Architectural Model',
  labelJp: '15階・夏影町都市計画ジオラマ模型',
  actionText: 'Inspect 1988 City Masterplan & Blueprints',
  position: {
    x: -115.5,
    y: 0,
    z: -245.0
  },
  interiorId: 'int_office_floor',
  toastMessage: 'Inspected the 1988 Natsukage-cho Architectural Scale Model on 15F!',
  dialogueTitle: '15F Urban Design Division — City Scale Model',
  dialogueJp: '夏影町・都市整備マスタープラン模型',
  dialogueText: 'A lighted architectural scale model displays the connected three-town region: Natsukage Central, Saitama-Shintoshin Metropolis, and Fujiyoshida at the foot of Mount Fuji.',
  memoryToUnlock: 'mem_skyline_deck'
}, {
  id: 'act_office_rooftop_telescope',
  label: '30F Sky Deck Brass Panorama Telescope',
  labelJp: '30階スカイデッキ・高倍率パノラマ望遠鏡',
  actionText: 'Look Through 30th-Floor Rooftop Telescope',
  position: {
    x: -70.0,
    y: 0,
    z: -241.5
  },
  interiorId: 'int_office_rooftop',
  toastMessage: '30F Skyline Panorama Unlocked! Side Quest "30th-Floor Skyline Observatory" Complete!',
  dialogueTitle: '30th-Floor Sky Deck — 360° City Horizon',
  dialogueJp: '地上30階・茜空とネオンの水平線',
  dialogueText: 'High above the downtown avenues, the wind carries the distant chime of the commuter line. Through the brass telescope you can see Mount Fuji in the west and Saitama-Shintoshin in the east.',
  memoryToUnlock: 'mem_skyline_deck',
  completesSideQuestId: 'sq_skyline_panorama'
}, {
  id: 'act_hotel_sky_piano',
  label: '18F Starlight Lounge Grand Piano & Terrace',
  labelJp: '18階スカイラウンジ・グランドピアノと展望窓',
  actionText: 'Listen to Evening Jazz & Admire River View',
  position: {
    x: 36.2,
    y: 0,
    z: -244.5
  },
  interiorId: 'int_hotel_sky_lounge',
  toastMessage: 'Enjoyed city-pop piano chords at the 18F Starlight Sky Lounge!',
  dialogueTitle: 'Hotel Grand Harukawa 18F — Starlight Sky Lounge',
  dialogueJp: 'ホテル最上階・春川を見下ろすピアノラウンジ',
  dialogueText: 'Crystal glasses clink softly as a pianist plays a slow Rhodes-and-grand-piano arrangement of "Harukawa Evening Breeze". Below the floor-to-ceiling windows, the three illuminated river bridges glow like necklaces of amber.',
  memoryToUnlock: 'mem_skyline_deck',
  completesSideQuestId: 'sq_skyline_panorama'
}, {
  id: 'act_mall_rooftop_ferris',
  label: 'Chuo Mall RF Rooftop Mini-Amusement & Sky View',
  labelJp: 'デパート屋上・ミニ観覧車と展望テラス',
  actionText: 'Enjoy Department Store Rooftop Sky Garden',
  position: {
    x: 114.0,
    y: 0,
    z: -243.5
  },
  interiorId: 'int_mall_rooftop',
  toastMessage: 'Visited the nostalgic 1988 Department Store Rooftop Amusement Garden!',
  dialogueTitle: 'Chuo Department Store — Rooftop Sky Garden',
  dialogueJp: '懐かしいデパート屋上遊園地と青空',
  dialogueText: 'Pastel coin-operated panda rides, a spinning neon flower arch, and white pergola benches overlook the bustling commercial district—a beloved weekend memory of 1980s Japanese department stores.',
  memoryToUnlock: 'mem_mall_plaza'
}];
export const LANDMARKS = [{
  id: 'loc_tasogare_records',
  name: 'Tasogare Records',
  nameJp: '黄昏レコード店',
  district: 'showa_old_town',
  iconCategory: 'shop',
  position: {
    x: -36,
    y: 0,
    z: -8
  },
  radius: 10,
  description: 'A cramped wooden shop packed with 1970s folk LPs, city-pop singles, and refurbished cassette decks. [Enterable Building]'
}, {
  id: 'loc_kissaten_kohaku',
  name: 'Kissaten Kohaku',
  nameJp: '純喫茶 琥珀',
  district: 'showa_old_town',
  iconCategory: 'cafe',
  position: {
    x: -52,
    y: 0,
    z: 9
  },
  radius: 10,
  description: 'Velvet booths, stained-glass lamps, melon cream soda, and the gentle clink of porcelain cups. [Enterable Building]'
}, {
  id: 'loc_inari_shrine',
  name: 'Inari Wayside Shrine & Hall',
  nameJp: '稲荷神社・拝殿',
  district: 'shrine_district',
  iconCategory: 'shrine',
  position: {
    x: -66,
    y: 0,
    z: -8
  },
  radius: 10,
  description: 'A vermilion wooden torii courtyard, stone lanterns, and enterable cedar prayer hall tucked on a wooded slope. [Enterable Building]'
}, {
  id: 'loc_ramen_tatsu',
  name: 'Ramen Tatsu',
  nameJp: '中華そば ラーメン龍',
  district: 'nightlife_district',
  iconCategory: 'cafe',
  position: {
    x: -6,
    y: 0,
    z: -9
  },
  radius: 10,
  description: 'Red paper lanterns and red noren curtains framing a steaming counter of midnight shoyu ramen. [Enterable Building]'
}, {
  id: 'loc_starlight_arcade',
  name: 'Starlight Game Center',
  nameJp: 'ゲームセンター星光',
  district: 'nightlife_district',
  iconCategory: 'nightlife',
  position: {
    x: 10,
    y: 0,
    z: 9
  },
  radius: 10,
  description: 'CRT cabinets glowing in the dusk, 100-yen coins stacked on bezels, and a playable 1986 racing cabinet. [Enterable Building]'
}, {
  id: 'loc_vending_alley',
  name: 'Retro Vending & Karaoke Alley',
  nameJp: '自販機コーナー・ネオン横丁',
  district: 'nightlife_district',
  iconCategory: 'nightlife',
  position: {
    x: 4,
    y: 0,
    z: -13
  },
  radius: 8,
  description: 'A row of humming beverage machines and karaoke neon signs casting warm light onto damp asphalt.'
}, {
  id: 'loc_harukawa_station',
  name: 'Harukawa Grand Station',
  nameJp: '春川駅・改札広場',
  district: 'harukawa',
  iconCategory: 'station',
  position: {
    x: 36,
    y: 0,
    z: -11
  },
  radius: 12,
  description: 'Commuter railway station plaza with rotary roundabout, enterable ticket concourse, split-flap board, and working six-station trains. [Enterable Building]'
}, {
  id: 'loc_harukawa_konbini',
  name: 'Harukawa 24H Mart',
  nameJp: 'はるかわマート',
  district: 'harukawa',
  iconCategory: 'shop',
  position: {
    x: 32,
    y: 0,
    z: 10
  },
  radius: 10,
  description: 'Bright striped awning, magazine racks by the window, and warm oden steam on cool nights. [Enterable Building]'
}, {
  id: 'loc_harukawa_riverside',
  name: 'Harukawa Riverside Terrace',
  nameJp: '春川河川敷と赤橋',
  district: 'riverfront',
  iconCategory: 'viewpoint',
  position: {
    x: 60,
    y: 0,
    z: 6
  },
  radius: 14,
  description: 'Concrete embankment steps, a vermilion steel footbridge, and weeping willows overlooking the shimmering Harukawa.'
}, {
  id: 'loc_shotengai_arcade',
  name: 'Suzuran Covered Shotengai Arcade',
  nameJp: 'すずらん通り商店街アーケード',
  district: 'showa_old_town',
  iconCategory: 'shop',
  position: {
    x: -92,
    y: 0,
    z: 0
  },
  radius: 14,
  description: 'A nostalgic 1970s covered shopping street lined with a bakery, bookstore, hanging banners, and globe lamps.'
}, {
  id: 'loc_chuo_mall',
  name: 'Chuo Plaza Department Store (1F / 3F / RF)',
  nameJp: '中央デパート（1階・3階呉服・屋上遊園地）',
  district: 'neon_district',
  iconCategory: 'mall',
  position: {
    x: 2,
    y: 0,
    z: 28
  },
  radius: 14,
  description: 'A multi-floor 1980s department store with a working elevator connecting the 1F Atrium, 3F Kimono & Fashion Boutique, and RF Sky Garden. [Multi-Floor Building]'
}, {
  id: 'loc_daikoku_supermarket',
  name: 'Daikoku Family Supermarket',
  nameJp: '大黒屋スーパーマーケット',
  district: 'neon_district',
  iconCategory: 'supermarket',
  position: {
    x: -28,
    y: 0,
    z: 28
  },
  radius: 13,
  description: 'A bustling neighborhood supermarket with stocked grocery aisles, shopping baskets, and evening bargain sales. [Enterable Building]'
}, {
  id: 'loc_mizuno_residence',
  name: 'Mizuno Family Residence',
  nameJp: '水野家住宅（南住宅団地）',
  district: 'residential_district',
  iconCategory: 'home',
  position: {
    x: -20,
    y: 0,
    z: 50
  },
  radius: 12,
  description: 'A classic two-story Japanese family home with a walled garden, tatami living room, and interactive wardrobe mirror. [Enterable Building]'
}, {
  id: 'loc_minami_apartment',
  name: 'Minami Danchi Apartment Block 204',
  nameJp: '南住宅団地アパート204号室',
  district: 'residential_district',
  iconCategory: 'home',
  position: {
    x: -4,
    y: 0,
    z: 65
  },
  radius: 12,
  description: 'A lived-in 1980s concrete apartment building with exterior stairs, wardrobe closet, and second-floor balcony view. [Enterable Building]'
}, {
  id: 'loc_natsukage_school',
  name: 'Natsukage Municipal School & Yard',
  nameJp: '夏影第一学園・校庭',
  district: 'school_district',
  iconCategory: 'school',
  position: {
    x: -68,
    y: 0,
    z: 76
  },
  radius: 16,
  description: 'A neighborhood school with a clocktower, sandy schoolyard track, sports court, and enterable classroom & corridor. [Enterable Building]'
}, {
  id: 'loc_himawari_park',
  name: 'Himawari Park & Akichi Pipe Lot',
  nameJp: 'ひまわり公園と土管の空き地',
  district: 'residential_district',
  iconCategory: 'park',
  position: {
    x: 14,
    y: 0,
    z: 60
  },
  radius: 14,
  description: 'A nostalgic suburban park and vacant lot with stacked concrete pipes, swings, benches, and cherry trees.'
}, {
  id: 'loc_showa_station',
  name: 'Showa-mae Commuter Station',
  nameJp: '昭和前駅',
  district: 'showa_old_town',
  iconCategory: 'station',
  position: {
    x: -82,
    y: 0,
    z: -19
  },
  radius: 12,
  description: 'Commuter railway station connecting Showa Old Town and the Covered Shotengai to the rest of the city.'
}, {
  id: 'loc_hilltop_viewpoint',
  name: 'Takamiyama Hilltop Viewpoint & Shrine',
  nameJp: '高見山展望台・山頂鳥居',
  district: 'hilltop_viewpoint',
  iconCategory: 'viewpoint',
  position: {
    x: -105,
    y: 14,
    z: -88
  },
  radius: 16,
  description: 'A high observation platform and summit torii reached via the winding mountain road or stone trail, offering a panoramic view of the entire city.'
}, {
  id: 'loc_east_promenade',
  name: 'East Bank Waterfront Promenade & Izakaya',
  nameJp: '春川東岸プロムナード・川床横丁',
  district: 'riverfront',
  iconCategory: 'nightlife',
  position: {
    x: 98,
    y: 0,
    z: 0
  },
  radius: 15,
  description: 'Across the Harukawa bridges lies a lantern-lit waterfront promenade with riverfront dining, benches, and night views.'
}, {
  id: 'loc_downtown_towers',
  name: 'Chuo Dai-Ichi 30F Landmark Tower & Skyline Plaza',
  nameJp: '中央第一ランドマークタワー（1階・15階・30階展望台）',
  district: 'downtown_district',
  iconCategory: 'tower',
  position: {
    x: 14,
    y: 0,
    z: -36
  },
  radius: 15,
  description: 'Soaring 30-storey glass-and-steel landmark office tower with a working elevator to the 1F Lobby, 15F Design Floor, and 30F Panorama Sky Deck. [Multi-Floor Tower]'
}, {
  id: 'loc_grand_hotel_tower',
  name: 'Hotel Grand Harukawa Tower (1F / 8F / 18F)',
  nameJp: 'ホテル春川閣タワー（1階・8階客室・18階スカイラウンジ）',
  district: 'riverfront',
  iconCategory: 'tower',
  position: {
    x: 112,
    y: 0,
    z: -20
  },
  radius: 15,
  description: 'An 18-storey waterfront luxury hotel tower with working elevator access to the 1F Chandelier Lobby, 8F River-View Suite, and 18F Starlight Sky Lounge. [Multi-Floor Tower]'
}, {
  id: 'loc_saitama_sky_tower',
  name: 'Saitama-Shintoshin 85m Mega-Tower & Heliport (Town 2)',
  nameJp: 'さいたま新都心・85mメガタワー＆ヘリポート',
  district: 'saitama_metropolis',
  iconCategory: 'tower',
  position: {
    x: 460,
    y: 0,
    z: -60
  },
  radius: 26,
  description: 'Towering 85-meter neon skyscraper in Town 2 with an executive helicopter pad, Saitama Blues live arena, and tank garrison.'
}, {
  id: 'loc_vice_bay_marina',
  name: 'Vice Bay Marina & Speedboat Harbor (Town 2)',
  nameJp: 'ヴァイス湾岸マリーナ＆モーターボート港',
  district: 'vice_bay_marina',
  iconCategory: 'viewpoint',
  position: {
    x: 740,
    y: 0,
    z: 20
  },
  radius: 26,
  description: 'Palm-lined Vice bayshore harbor where you can pilot the twin-outboard speedboat across the ocean and river.'
}, {
  id: 'loc_mount_fuji_peak',
  name: 'Mount Fuji (富士山) Sacred Volcano & Chureito Pagoda (Town 3)',
  nameJp: '霊峰・富士山と忠霊塔五重塔（第3都市）',
  district: 'mount_fuji_summit',
  iconCategory: 'shrine',
  position: {
    x: -640,
    y: 0,
    z: -180
  },
  radius: 45,
  description: 'Colossal snow-crowned Mount Fuji rising 220m above the western town of Fujiyoshida, framed by a 5-storey vermilion pagoda and crater lake.'
}];
export const COLLECTIBLES = [{
  id: 'item_quest_cassette',
  name: "Harukawa Evening Breeze '84",
  nameJp: '春川の夕風 ’84（カセット）',
  category: 'cassette',
  district: 'riverfront',
  position: {
    x: 62,
    y: 0.55,
    z: 12
  },
  year: '1984',
  description: 'An amber-shell Maxell UD-II 60 cassette tape with handwritten kanji on the spine. Recorded by Kenji and his late wife Haruko beside the river.',
  memoryQuote: '“Listen closely—behind the acoustic guitar, you can still hear the Harukawa river current and the 6 PM town chimes.”',
  isQuestItem: true,
  melodyNotes: [523.25, 659.25, 783.99, 739.99, 659.25, 587.33, 523.25, 440.0]
}, {
  id: 'item_cassette_neon',
  name: 'Midnight Neon Mix Vol. 3',
  nameJp: '真夜中のネオン・ミックス',
  category: 'cassette',
  district: 'nightlife_district',
  position: {
    x: 4.2,
    y: 0.55,
    z: -12.8
  },
  year: '1987',
  description: 'A chrome cassette dubbed off FM Tokyo late at night, resting atop a warm canned-coffee vending machine.',
  memoryQuote: '“Side A starts right after the DJ announces the midnight rain forecast for coastal prefectures.”',
  melodyNotes: [440.0, 554.37, 659.25, 880.0, 783.99, 659.25, 554.37, 493.88]
}, {
  id: 'item_cassette_station',
  name: 'Platform 2 Departure Chime',
  nameJp: '春川駅発車メロディ録音',
  category: 'cassette',
  district: 'harukawa',
  position: {
    x: 42.5,
    y: 0.85,
    z: -12.5
  },
  year: '1991',
  description: 'A micro-cassette left by a railfan on the station platform bench. Captures the two-car local train doors hissing shut.',
  memoryQuote: '“Ding-dong, ding-dong... The yellow-and-green commuter train rumbles over the iron bridge toward the sea.”',
  melodyNotes: [659.25, 523.25, 587.33, 392.0, 392.0, 587.33, 659.25, 523.25]
}, {
  id: 'item_photo_showa',
  name: 'Sepia Photo: Shotengai Summer 1978',
  nameJp: '昭和53年・商店街の夏祭り',
  category: 'photograph',
  district: 'showa_old_town',
  position: {
    x: -55.5,
    y: 0.55,
    z: 10.5
  },
  year: '1978',
  description: 'A deckle-edged silver gelatin photograph showing paper lanterns strung between Kissaten Kohaku and Tasogare Records.',
  memoryQuote: '“Everyone wore yukata and carried sparklers; ice blocks sat in front of the fishmonger to cool the breeze.”'
}, {
  id: 'item_photo_arcade',
  name: 'Polaroid: Starlight High Score 1986',
  nameJp: '星光ゲーセン・ハイスコア記念',
  category: 'photograph',
  district: 'nightlife_district',
  position: {
    x: 13.5,
    y: 0.55,
    z: -10.5
  },
  year: '1986',
  description: 'An instant Polaroid snapshot tucked beside the back-alley neon transformer. Shows three friends grinning around an OutRun cabinet.',
  memoryQuote: '“9,999,990 PTS — Initials: M.H. Written in silver marker along the white border.”'
}, {
  id: 'item_record_twilight',
  name: 'Amber Twilight LP (City Pop Pressing)',
  nameJp: '琥珀のトワイライト・LP盤',
  category: 'record',
  district: 'showa_old_town',
  position: {
    x: -40.5,
    y: 0.55,
    z: -6.8
  },
  year: '1982',
  description: 'A translucent amber 12-inch vinyl record in an illustrated sleeve depicting a coastal highway at sunset.',
  memoryQuote: '“Pressed in Shibuya, 1982. The saxophone solo on Track 4 still sounds like salt air and warm asphalt.”'
}, {
  id: 'item_record_shrine',
  name: 'Natsukage Folk 7-Inch Single',
  nameJp: '夏影フォーク・EPドーナツ盤',
  category: 'record',
  district: 'shrine_district',
  position: {
    x: -65.5,
    y: 0.55,
    z: -7.5
  },
  year: '1975',
  description: 'A 45-RPM donut vinyl single resting in a cedar offering box by the Inari Wayside Shrine.',
  memoryQuote: '“Recorded in a single take with two acoustic guitars and wind chimes hanging from the veranda.”'
}, {
  id: 'item_diary_postbox',
  name: 'Diary Fragment: July 18, 1985',
  nameJp: '絵日記の切れ端（昭和60年7月18日）',
  category: 'diary',
  district: 'showa_old_town',
  position: {
    x: -27.5,
    y: 0.55,
    z: 8.5
  },
  year: '1985',
  description: 'A grid-lined notebook page folded inside a bicycle basket near the red round postbox.',
  memoryQuote: '“School ended at noon today. We drank cold ramune until the glass marbles rattled, then raced our bikes toward the bridge.”'
}, {
  id: 'item_diary_konbini',
  name: 'Diary Fragment: August 31, 1992',
  nameJp: 'ルーズリーフの日記（平成4年8月31日）',
  category: 'diary',
  district: 'harukawa',
  position: {
    x: 30.5,
    y: 0.55,
    z: 11.5
  },
  year: '1992',
  description: 'A fountain-pen entry written on cream loose-leaf paper found near the Harukawa Konbini bench.',
  memoryQuote: '“Tomorrow September begins, yet the streetlights by Harukawa Station still glow as if August refuses to end.”'
}, {
  id: 'item_cassette_shotengai',
  name: 'Suzuran Arcade Shopping Jingle Tape',
  nameJp: 'すずらん商店街・夕方のテーマ録音',
  category: 'cassette',
  district: 'showa_old_town',
  position: {
    x: -94.0,
    y: 0.55,
    z: -3.5
  },
  year: '1979',
  description: 'A promotional cassette from the Suzuran Covered Shotengai featuring cheerful organ melodies played over the arcade PA.',
  memoryQuote: '“Fresh croquettes at 4 PM! Whenever that organ tune echoed under the skylight roof, every child in town ran toward the bakery.”',
  melodyNotes: [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 1046.5, 783.99]
}, {
  id: 'item_photo_residential',
  name: 'Snapshot: Himawari Park Fireworks 1983',
  nameJp: 'ひまわり公園の手持ち花火（昭和58年）',
  category: 'photograph',
  district: 'residential_district',
  position: {
    x: 14.5,
    y: 0.55,
    z: 58.5
  },
  year: '1983',
  description: 'A glossy color print found beside the Himawari Park bench in the southern residential district.',
  memoryQuote: '“Sparklers reflected in a tin bucket of water while laughter drifted between the tiled roofs.”'
}, {
  id: 'item_record_riverfront',
  name: 'East Promenade Bossa Nova EP',
  nameJp: '春川東岸ボサノヴァ・7インチ盤',
  category: 'record',
  district: 'riverfront',
  position: {
    x: 96.0,
    y: 0.55,
    z: 4.5
  },
  year: '1988',
  description: 'A 45-RPM jacket left on the East Bank Waterfront Promenade overlooking the three illuminated bridges.',
  memoryQuote: '“Played on portable turntables along the river terrace while the commuter train rumbled across the north bridge.”'
}, {
  id: 'item_cassette_hilltop',
  name: "Takamiyama Sunset FM Broadcast '85",
  nameJp: '高見山展望台・FM夕暮れ録音 ’85',
  category: 'cassette',
  district: 'hilltop_viewpoint',
  position: {
    x: -108.0,
    y: 14.55,
    z: -88.0
  },
  year: '1985',
  description: 'A metallic cassette recorded at the summit of Takamiyama Hilltop where the FM radio signal comes in crystal clear above the town roofs.',
  memoryQuote: '“From up here by the observation railing, the whole city looks like a jewelry box of amber and neon.”',
  melodyNotes: [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 587.33]
}, {
  id: 'item_diary_school',
  name: 'School Notebook: Class 3-B Sketch',
  nameJp: '夏影第一学園・放課後の自由帳',
  category: 'diary',
  district: 'school_district',
  position: {
    x: -64.0,
    y: 0.55,
    z: 68.0
  },
  year: '1983',
  description: 'A B5 campus notebook found by the Natsukage Municipal School yard gate, filled with doodles of concrete pipes and secret bases.',
  memoryQuote: '“Meet at the three concrete pipes in the vacant lot at 4:30 PM! Bring comic books and ramune!”'
}];
export const MEMORIES = [{
  id: 'mem_arrival',
  title: 'Arrival in Natsukage-cho',
  titleJp: '夏影町への帰郷',
  era: 'Late Summer • Present & Past',
  unlockedByDefault: true,
  text: 'Stepping off the afternoon train, three connected towns stretch from the snow-crowned cone of Mount Fuji in the west to Natsukage Central Town and the neon supertall skyline of Saitama-Shintoshin Vice Metropolis in the east.',
  poemJp: '遠く鳴る 踏切の音と 蝉しぐれ'
}, {
  id: 'mem_forgotten_cassette',
  title: 'Echoes of Summer 1984 (Quest Memory)',
  titleJp: '1984年の夏影・春川の旋律',
  era: 'August 1984 • Unlocked by The Forgotten Cassette',
  unlockedByDefault: false,
  text: 'When Kenji slid the amber cassette into the brushed-aluminum deck at Tasogare Records, the tape hiss bloomed into Haruko’s gentle acoustic melody. Beneath every chord ran the unmistakable hush of the Harukawa river at dusk—a love letter preserved in magnetic oxide for forty summers.',
  poemJp: 'カセットの 回転止まぬ 茜空'
}, {
  id: 'mem_kissaten',
  title: 'Velvet & Amber Coffee',
  titleJp: '琥珀色のサイフォン珈琲',
  era: 'October 1979 • Showa Old Town',
  unlockedByDefault: false,
  text: 'At Kissaten Kohaku, time is measured not by clocks but by water rising through glass siphons. Rain or shine, Aoi keeps the turntable spinning low enough for daydreamers to write postcards in the velvet booths.',
  poemJp: '硝子越し 琥珀に溶ける 午後の影'
}, {
  id: 'mem_neon_alley',
  title: '100-Yen Arcade Constellations',
  titleJp: '百円玉の銀河系',
  era: 'December 1986 • Nightlife Quarter',
  unlockedByDefault: false,
  text: 'Between the savory steam of Ramen Tatsu and the CRT glow of Starlight Game Center, the boulevard turns into its own constellation after sundown—magenta reflections dancing in every rain puddle.',
  poemJp: 'ネオン管 水たまりへと 降りてくる'
}, {
  id: 'mem_vinyl_crates',
  title: 'Obi Strips & Sunset Grooves',
  titleJp: '帯付きレコードと夕暮れの針音',
  era: 'July 1982 • Tasogare Records',
  unlockedByDefault: false,
  text: 'Inside Tasogare Records, dust motes float through amber afternoon light as the needle drops onto a translucent city-pop pressing.',
  poemJp: 'レコードの 溝に宿りし 潮の風'
}, {
  id: 'mem_tatami_summer',
  title: 'Tatami Summer Afternoons',
  titleJp: '畳の香りと扇風機の夏',
  era: 'August 1983 • Minami Residential Colony',
  unlockedByDefault: false,
  text: 'In the quiet southern residential lanes, wind chimes ring from wooden eaves while an oscillating blue fan cools the tatami living room.',
  poemJp: '風鈴の 音にまどろむ 昼下がり'
}, {
  id: 'mem_mall_plaza',
  title: 'Bubble-Era Atrium Dreams',
  titleJp: 'デパート噴水広場の休日',
  era: 'November 1988 • Chuo Shopping Mall',
  unlockedByDefault: false,
  text: 'Under the bright skylight of Chuo Plaza, families gather by the indoor fountain and ride the elevator up to the 3F Kimono Boutique and Rooftop Sky Garden.',
  poemJp: '噴水の しぶきに映る 街の夢'
}, {
  id: 'mem_river_promenade',
  title: 'Three Bridges over the Harukawa',
  titleJp: '春川に架かる三つの橋',
  era: 'September 1990 • Harukawa Riverfront',
  unlockedByDefault: false,
  text: 'Standing on the East Bank Promenade at twilight, the North Iron Bridge, Central Vermilion Bridge, and South Promenade Bridge shimmer like ribbons of lantern light across the dark water.',
  poemJp: '川面へと 灯り連なる 宵の橋'
}, {
  id: 'mem_supermarket_evening',
  title: '5 PM Chimes & Supermarket Baskets',
  titleJp: '夕焼けチャイムと買い物カゴ',
  era: 'October 1985 • Daikoku Supermarket',
  unlockedByDefault: false,
  text: 'As the 5 PM town melody drifts over the rooftops, red shopping baskets fill with fresh tangerines, croquettes, and curry roux for dinner.',
  poemJp: '夕餉どき カゴに満ちゆく 街の幸'
}, {
  id: 'mem_school_sunset',
  title: 'After-School Chalk Dust & Sunset Track',
  titleJp: '放課後の黒板と茜色の校庭',
  era: 'July 1983 • Natsukage Municipal School',
  unlockedByDefault: false,
  text: 'Long shadows stretch across the sandy schoolyard and concrete pipes in the vacant lot while the brass band practices on the third floor.',
  poemJp: '白線の 消えゆく校庭 夏の雲'
}, {
  id: 'mem_hilltop_panorama',
  title: 'Sunset Over Natsukage Panorama',
  titleJp: '高見山から見下ろす万灯の街',
  era: 'August 1989 • Takamiyama Hilltop Viewpoint',
  unlockedByDefault: false,
  text: 'At the summit of Takamiyama, the whole city breathes below—trains gliding between stations, headlights tracing the avenues, and neon reflected in the Harukawa river.',
  poemJp: '展望台 街の灯りが 星になる'
}, {
  id: 'mem_bakery_warmth',
  title: 'Golden Hour under the Arcade Skylight',
  titleJp: 'すずらん商店街・焼きたてパンの香り',
  era: 'May 1978 • Suzuran Covered Shotengai',
  unlockedByDefault: false,
  text: 'Trays of sugar-crusted melon-pan and Hokkaido milk bread steam gently outside Hana Kimura’s bakery while the covered arcade’s globe lamps flicker on at dusk.',
  poemJp: 'アーケード 甘い香りに 暮れなずむ'
}, {
  id: 'mem_shrine_lanterns',
  title: 'Vermilion Torii & Cedar Lanterns',
  titleJp: '稲荷神社の石灯籠と秋祭り',
  era: 'October 1975 • Inari Shrine Sanctuary',
  unlockedByDefault: false,
  text: 'Up the moss-lined stone steps behind the vermilion torii gates, paper lanterns glow warmly against ancient cedar bark as wishes are tied to wooden racks.',
  poemJp: '参道の 灯籠ゆれる 秋の宵'
}, {
  id: 'mem_skyline_deck',
  title: 'Thirty Floors Above the Twilight Boulevards',
  titleJp: '地上三十階・摩天楼の展望デッキ',
  era: 'December 1988 • Chuo Landmark Tower & Hotel Sky Lounge',
  unlockedByDefault: false,
  text: 'As the express elevator chimes at the 30th-floor observatory, the high-rise skyline opens onto a breathtaking sea of amber windows, roundabouts, and distant mountain ridges.',
  poemJp: '摩天楼 雲より高く 灯をともす'
}, {
  id: 'mem_wardrobe_seasons',
  title: 'Silk Sleeves & Seasonal Winds',
  titleJp: '四季の装い・桜吹雪と粉雪の街',
  era: 'Spring, Summer & Winter • Natsukage Wardrobe',
  unlockedByDefault: false,
  text: 'Whether strolling beneath drifting cherry blossom petals in a dyed indigo yukata or watching snow settle over tiled eaves in a wool coat and scarf, every season paints Natsukage-cho anew.',
  poemJp: '花吹雪 めぐる季節の 袖かろく'
}];
export const NPCS = [{
  id: 'npc_kenji',
  name: 'Kenji Morimoto',
  nameJp: '森本 健司',
  role: 'Owner, Tasogare Records',
  district: 'showa_old_town',
  position: {
    x: -36,
    y: 0,
    z: -6.5
  },
  facingAngle: 0.2,
  palette: {
    hair: '#d8dce3',
    top: '#52685a',
    bottom: '#2f3640',
    accent: '#d98a4c',
    skin: '#f2cfb6'
  },
  accessory: 'glasses',
  getDialogue: state => {
    const hasTape = state.inventoryIds.includes('item_quest_cassette');
    if (state.questState === 'not_started' && !hasTape) {
      return {
        lines: [{
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Ah, welcome to Tasogare Records. You can step right inside our shop door behind me to browse the vinyl bins or sit in the listening booth.',
          jpFlavor: '「いらっしゃい。黄昏レコードへようこそ。店内でもゆっくり試聴できるよ。」'
        }, {
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Truth be told, my heart is a bit heavy today. Last evening I walked out to the Harukawa Riverfront to listen to an old home-recorded cassette—one my late wife Haruko and I taped in the summer of 1984.',
          jpFlavor: '「実はね、大切なカセットを春川の河川敷に置き忘れてしまったんだ…」'
        }, {
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Would you look near the willow bench along the Harukawa riverside embankment on the east side of the city (X: 62, Z: 12)? Also, tune your radio to our new 80s/90s Saitama Blues sing-along tracks!',
          jpFlavor: '「東の春川河川敷、柳のベンチのあたりを探してはくれないかい？」'
        }],
        onComplete: s => {
          s.questState = 'search_riverside';
          s.storyFlags.metKenji = true;
          if (s.sideQuests.sq_special_record === 'not_started') {
            s.sideQuests.sq_special_record = 'active';
          }
          return 'Quest Started: The Forgotten Cassette (+ Side Quest: The 1982 Amber Pressing)!';
        }
      };
    }
    if (hasTape && state.questState !== 'completed') {
      return {
        lines: [{
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Wait... that amber Maxell shell in your hand! You actually found "Harukawa Evening Breeze \'84" down by the river embankment!',
          jpFlavor: '「おお…！その琥珀色のカセット、見つけてくれたのかい！」'
        }, {
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: '*Click—whirrr.* Listen to that... Behind Haruko’s guitar chords, you can still hear the cicadas and the 6 PM chimes echoing off the red bridge.',
          jpFlavor: '「カチッ… ああ、あの夏の音がそのまま残っているよ。」'
        }, {
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Thank you from the bottom of my heart. Please keep a dubbed copy in your Walkman inventory so you can play it anytime—and hold onto this memory of our city.',
          jpFlavor: '「本当にありがとう。この街の記憶を、君にも託すよ。」'
        }],
        onComplete: s => {
          s.questState = 'completed';
          s.storyFlags.completedForgottenCassette = true;
          if (!s.unlockedMemoryIds.includes('mem_forgotten_cassette')) {
            s.unlockedMemoryIds.push('mem_forgotten_cassette');
          }
          return 'Quest Completed: The Forgotten Cassette! Unlocked Memory "Echoes of Summer 1984".';
        }
      };
    }
    if (state.questState === 'search_riverside') {
      return {
        lines: [{
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Still searching for the tape? Follow the main avenue east through the Neon District, or hop on the commuter train to Harukawa Station.',
          jpFlavor: '「この通りをまっすぐ東へ抜けるか、電車で春川駅へ向かうといい。」'
        }, {
          speaker: 'Kenji Morimoto',
          speakerJp: '森本 健司',
          role: 'Tasogare Records Owner',
          text: 'Once you reach the Harukawa Riverfront terrace (around X: 62, Z: 12), check beside the wooden bench under the willow tree.',
          jpFlavor: '「河川敷の南側のベンチのそばできっと光っているはずだよ。」'
        }]
      };
    }
    return {
      lines: [{
        speaker: 'Kenji Morimoto',
        speakerJp: '森本 健司',
        role: 'Tasogare Records Owner',
        text: 'Whenever that 1984 tape spins on the deck, the whole shop smells like river reeds and summer dusk again. Feel free to step inside Tasogare Records anytime!',
        jpFlavor: '「いつでもインベントリ［I］からあのテープを再生して聴いておくれ。」'
      }]
    };
  }
}, {
  id: 'npc_aoi',
  name: 'Aoi Tachibana',
  nameJp: '橘 葵',
  role: 'Barista, Kissaten Kohaku',
  district: 'showa_old_town',
  position: {
    x: -52,
    y: 0,
    z: 6.2
  },
  facingAngle: 3.1,
  palette: {
    hair: '#2d2438',
    top: '#f4ebd9',
    bottom: '#5c3c2e',
    accent: '#9c4132',
    skin: '#f6d6be'
  },
  accessory: 'apron',
  getDialogue: state => ({
    lines: [{
      speaker: 'Aoi Tachibana',
      speakerJp: '橘 葵',
      role: 'Kissaten Kohaku Master',
      text: 'Welcome to Kissaten Kohaku. Step through the door behind me to sit in our window seats or lounge sofa and order siphon coffee!',
      jpFlavor: '「純喫茶・琥珀へようこそ。店内の窓際席やソファでゆっくりしていってくださいね。」'
    }, {
      speaker: 'Aoi Tachibana',
      speakerJp: '橘 葵',
      role: 'Kissaten Kohaku Master',
      text: state.questState === 'completed' ? 'I heard the 1984 acoustic tape drifting across the street from Kenji’s shop! Have you also visited the Inari Shrine Hall just northwest of here?' : 'Have you checked on Mr. Kenji across the street at Tasogare Records, or visited the quiet Inari Shrine Hall at X: -68, Z: -9.8?',
      jpFlavor: '「北西の稲荷神社にも、不思議な昔日の記憶が眠っているそうですよ。」'
    }],
    onComplete: s => {
      if (s.sideQuests.sq_shrine_memory === 'not_started') {
        s.sideQuests.sq_shrine_memory = 'active';
      }
      if (!s.unlockedMemoryIds.includes('mem_kissaten')) {
        s.unlockedMemoryIds.push('mem_kissaten');
        return 'New Memory Unlocked: "Velvet & Amber Coffee" (+ Shrine Side Quest Logged)';
      }
      return null;
    }
  })
}, {
  id: 'npc_taro',
  name: 'Taro Kuroda',
  nameJp: '黒田 太郎',
  role: 'Chef, Ramen Tatsu',
  district: 'nightlife_district',
  position: {
    x: -6,
    y: 0,
    z: -6.0
  },
  facingAngle: 0.0,
  palette: {
    hair: '#1e2129',
    top: '#28334a',
    bottom: '#1c222e',
    accent: '#d64545',
    skin: '#ebbfa0'
  },
  accessory: 'cap',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Taro Kuroda',
      speakerJp: '黒田 太郎',
      role: 'Ramen Tatsu Chef',
      text: 'Irasshai! Duck under the red noren curtain behind me to enter Ramen Tatsu, grab a counter stool, and order a steaming bowl of midnight shoyu ramen!',
      jpFlavor: '「へいお待ち！暖簾をくぐって店内のカウンター席に座ってくれ！」'
    }, {
      speaker: 'Taro Kuroda',
      speakerJp: '黒田 太郎',
      role: 'Ramen Tatsu Chef',
      text: 'Want a secret tip? Type CAR, BIKE, TANK, HELI, or BOAT right on your keyboard anytime to summon a vehicle—or hit the Car Speed Boost to race out to Saitama Metropolis or Mount Fuji!',
      jpFlavor: '「キーボードで CAR・BIKE・TANK・HELI・BOAT と入力すれば、いつでも乗り物を召喚できるぜ！」'
    }],
    onComplete: s => {
      if (!s.unlockedMemoryIds.includes('mem_neon_alley')) {
        s.unlockedMemoryIds.push('mem_neon_alley');
        return 'New Memory Unlocked: "100-Yen Arcade Constellations"';
      }
      return null;
    }
  })
}, {
  id: 'npc_miki',
  name: 'Miki Hayakawa',
  nameJp: '早川 美紀',
  role: 'Arcade Regular',
  district: 'nightlife_district',
  position: {
    x: 10,
    y: 0,
    z: 6.2
  },
  facingAngle: 3.14,
  palette: {
    hair: '#4a2c40',
    top: '#d44d7a',
    bottom: '#2b4570',
    accent: '#42e2d4',
    skin: '#f5d4bd'
  },
  accessory: 'headphones',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Miki Hayakawa',
      speakerJp: '早川 美紀',
      role: 'Starlight Arcade Champion',
      text: 'Five hundred thousand points on a single 100-yen coin! Head inside Starlight Arcade behind me to play the 1986 Wangan OutRunner racing minigame yourself!',
      jpFlavor: '「ワンコインでハイスコア更新！店内のレーシング筐体ミニゲームも遊べるよ！」'
    }, {
      speaker: 'Miki Hayakawa',
      speakerJp: '早川 美紀',
      role: 'Starlight Arcade Champion',
      text: 'Also check out Chuo Shopping Mall and Daikoku Supermarket just south of here—and when I walked back from the Harukawa Riverfront earlier, I saw an amber cassette glinting near the willow bench (X: 62, Z: 12)!',
      jpFlavor: '「南にはデパートや大黒スーパーもあるし、春川の河川敷では琥珀色のカセットが光ってたよ！」'
    }]
  })
}, {
  id: 'npc_sato',
  name: 'Stationmaster Sato',
  nameJp: '佐藤 駅長',
  role: 'Harukawa Stationmaster',
  district: 'harukawa',
  position: {
    x: 36,
    y: 0,
    z: -9.5
  },
  facingAngle: 0.1,
  palette: {
    hair: '#68717a',
    top: '#1c2b45',
    bottom: '#152033',
    accent: '#e8c55a',
    skin: '#eddbc8'
  },
  accessory: 'cap',
  getDialogue: state => {
    if (state.sideQuests.sq_station_parcel === 'active') {
      return {
        lines: [{
          speaker: 'Stationmaster Sato',
          speakerJp: '佐藤 駅長',
          role: 'Harukawa Station',
          text: 'Aha! Is that the Commuter Festival banner parcel from Manager Ota at Daikoku Supermarket? Right on schedule!',
          jpFlavor: '「おお、大黒屋スーパーの太田店長からの記念横断幕の小包ですね！定刻通りの到着、感謝します！」'
        }, {
          speaker: 'Stationmaster Sato',
          speakerJp: '佐藤 駅長',
          role: 'Harukawa Station',
          text: 'Thank you for delivering it across town! Step inside the Station Concourse behind me anytime, or board our 6-station train line—or press [B] to build your own Minecraft-style railway tracks!',
          jpFlavor: '「［B］キーでマイクラ風の線路建設モードも使えますよ！」'
        }],
        onComplete: s => {
          s.sideQuests.sq_station_parcel = 'completed';
          if (!s.unlockedMemoryIds.includes('mem_supermarket_evening')) {
            s.unlockedMemoryIds.push('mem_supermarket_evening');
          }
          return 'Side Quest Complete: Express Parcel to Harukawa Station!';
        }
      };
    }
    return {
      lines: [{
        speaker: 'Stationmaster Sato',
        speakerJp: '佐藤 駅長',
        role: 'Harukawa Station',
        text: 'Safety check complete! Our railway now connects all 3 towns across 6 stations—from Fuji-Sanroku in the west to Saitama-Shintoshin in the east!',
        jpFlavor: '「出発進行！鉄道路線は西の富士山麓から東のさいたま新都心まで全6駅を結んで運行中です！」'
      }, {
        speaker: 'Stationmaster Sato',
        speakerJp: '佐藤 駅長',
        role: 'Harukawa Station',
        text: 'Press [B] (or click Track Builder) anytime to lay down your own custom railway tracks just like Minecraft and ride a train along your custom line!',
        jpFlavor: '「［B］キーの線路ビルダーで自由にレールを敷設して走らせることもできますよ！」'
      }]
    };
  }
}, {
  id: 'npc_hina',
  name: 'Hina Mizuno',
  nameJp: '水野 陽菜',
  role: 'Riverside Sketch Artist',
  district: 'riverfront',
  position: {
    x: 56,
    y: 0,
    z: -2.0
  },
  facingAngle: 1.5,
  palette: {
    hair: '#2c3545',
    top: '#f2f0e6',
    bottom: '#2b475c',
    accent: '#d9534f',
    skin: '#f7d9c4'
  },
  accessory: 'sketchbook',
  getDialogue: state => ({
    lines: [{
      speaker: 'Hina Mizuno',
      speakerJp: '水野 陽菜',
      role: 'Art Club Student',
      text: 'I love painting the three bridges along the Harukawa Riverfront! My family’s house is over in the Minami Residential Colony (X: -20, Z: 48)—and you can use our wardrobe mirror inside to try on Yukata or Seasonal coats!',
      jpFlavor: '「春川に架かる三つの橋を描くのが大好きなの！南住宅団地の私の家の姿見で着替えもできるわよ。」'
    }, {
      speaker: 'Hina Mizuno',
      speakerJp: '水野 陽菜',
      role: 'Art Club Student',
      text: state.collectedObjectIds.includes('item_quest_cassette') ? 'Oh, you picked up that old cassette tape from the south willow bench! Mr. Kenji in the Old Town will be so relieved.' : 'Are you looking for a lost cassette? Walk just a few steps south-east from here (X: 62, Z: 12) along the riverside walk—it’s glowing right beside the willow bench!',
      jpFlavor: '「少し南東に行った柳のベンチのすぐ横に、カセットテープがあったわよ！」'
    }]
  })
}, {
  id: 'npc_baker_hana',
  name: 'Hana Kimura',
  nameJp: '木村 花',
  role: 'Suzuran Shotengai Bakery',
  district: 'showa_old_town',
  position: {
    x: -86,
    y: 0,
    z: -4.8
  },
  facingAngle: 0.0,
  palette: {
    hair: '#4a3228',
    top: '#fff8eb',
    bottom: '#7a4930',
    accent: '#e08a44',
    skin: '#f5d5be'
  },
  accessory: 'apron',
  getDialogue: state => {
    if (state.sideQuests.sq_bakery_delivery === 'not_started') {
      return {
        lines: [{
          speaker: 'Hana Kimura',
          speakerJp: '木村 花',
          role: 'Suzuran Bakery Owner',
          text: 'Welcome to the Suzuran Covered Shotengai! Oh dear, our afternoon crate of melon-pan and milk bread was accidentally unloaded on the platform at Showa-mae Station (X: -79.5, Z: -17.0)!',
          jpFlavor: '「すずらん商店街へようこそ！実は昭和前駅のホームに焼きたてパンの木箱が置き忘れられてしまって…」'
        }, {
          speaker: 'Hana Kimura',
          speakerJp: '木村 花',
          role: 'Suzuran Bakery Owner',
          text: 'Could you walk just north to Showa-mae Station and check beside the platform bench for our wooden bakery crate?',
          jpFlavor: '「すぐ北の昭和前駅のホームで、うちの配達木箱を探してきてくれないかしら？」'
        }],
        onComplete: s => {
          s.sideQuests.sq_bakery_delivery = 'active';
          return 'Side Quest Started: The Missing Melon-Pan Delivery!';
        }
      };
    }
    return {
      lines: [{
        speaker: 'Hana Kimura',
        speakerJp: '木村 花',
        role: 'Suzuran Bakery Owner',
        text: state.sideQuests.sq_bakery_delivery === 'completed' ? 'Thank you so much for bringing back our melon-pan delivery crate from Showa-mae Station! The whole Shotengai smells like fresh butter and sugar again!' : 'Our missing bakery crate should be right on the Showa-mae Station platform (X: -79.5, Z: -17.0) just north of the arcade!',
        jpFlavor: '「本当にありがとう！北西の坂道を登ると高見山展望台から街が一望できるわよ。」'
      }]
    };
  }
}, {
  id: 'npc_mall_clerk',
  name: 'Reiko Takahashi',
  nameJp: '高橋 玲子',
  role: 'Chuo Mall Concierge',
  district: 'neon_district',
  position: {
    x: 2,
    y: 0,
    z: 23.5
  },
  facingAngle: 3.14,
  palette: {
    hair: '#221c2b',
    top: '#d9487d',
    bottom: '#1f283d',
    accent: '#ffd452',
    skin: '#f6d8c4'
  },
  accessory: 'bowtie',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Reiko Takahashi',
      speakerJp: '高橋 玲子',
      role: 'Chuo Department Store Guide',
      text: 'Welcome to Chuo Plaza Department Store! Inside, our elevator connects the 1F Atrium to the 3F Kimono & Fashion Boutique and the RF Rooftop Sky Garden!',
      jpFlavor: '「中央デパートへようこそ！店内奥のエレベーターで3階の呉服・ブティック売場や屋上遊園地へ上がれますよ。」'
    }, {
      speaker: 'Reiko Takahashi',
      speakerJp: '高橋 玲子',
      role: 'Chuo Department Store Guide',
      text: 'Visit the 3F Fitting Room Mirror (or press [C] anytime) to try on our traditional Yukata, Silk Kimono, School Uniform, or Winter Coat!',
      jpFlavor: '「3階の試着室ミラーや［C］キーのワードローブで、浴衣や着物への着替えもぜひお試しください！」'
    }],
    onComplete: s => {
      if (s.sideQuests.sq_yukata_festival === 'not_started') {
        s.sideQuests.sq_yukata_festival = 'active';
        return 'Side Quest Started: Festival Attire & Seasonal Stroll!';
      }
      return null;
    }
  })
}, {
  id: 'npc_supermarket_manager',
  name: 'Masao Ota',
  nameJp: '太田 正雄',
  role: 'Daikoku Supermarket Manager',
  district: 'neon_district',
  position: {
    x: -28,
    y: 0,
    z: 23.5
  },
  facingAngle: 3.14,
  palette: {
    hair: '#2a303c',
    top: '#e63946',
    bottom: '#1d2432',
    accent: '#ffd43b',
    skin: '#f2cfb6'
  },
  accessory: 'apron',
  getDialogue: state => {
    if (state.sideQuests.sq_station_parcel === 'not_started') {
      return {
        lines: [{
          speaker: 'Masao Ota',
          speakerJp: '太田 正雄',
          role: 'Daikoku Supermarket',
          text: 'Irasshaimase! Evening bargain sale is on now at Daikoku Supermarket! Say, could you do me a quick favor while I man the checkout aisles?',
          jpFlavor: '「いらっしゃいませ！大黒屋スーパータイムセール開催中！ちょっと頼まれてくれないかい？」'
        }, {
          speaker: 'Masao Ota',
          speakerJp: '太田 正雄',
          role: 'Daikoku Supermarket',
          text: 'Please take this Commuter Festival banner parcel over to Stationmaster Sato at Harukawa Station (X: 36, Z: -9.5) in the Station District!',
          jpFlavor: '「春川駅の佐藤駅長（X: 36, Z: -9.5）へ、この急行小包を届けてほしいんだ！」'
        }],
        onComplete: s => {
          s.sideQuests.sq_station_parcel = 'active';
          return 'Side Quest Started: Express Parcel to Harukawa Station!';
        }
      };
    }
    return {
      lines: [{
        speaker: 'Masao Ota',
        speakerJp: '太田 正雄',
        role: 'Daikoku Supermarket',
        text: state.sideQuests.sq_station_parcel === 'completed' ? 'Stationmaster Sato called to say the parcel arrived safely! Step inside Daikoku Supermarket anytime for half-price croquettes and snacks!' : 'Please deliver that parcel to Stationmaster Sato outside Harukawa Station (X: 36, Z: -9.5)!',
        jpFlavor: '「いつもありがとう！店内の食品売場もゆっくり見ていってくれ！」'
      }]
    };
  }
}, {
  id: 'npc_school_teacher',
  name: 'Sensei Sakamoto',
  nameJp: '坂本 先生',
  role: 'Natsukage School Teacher',
  district: 'school_district',
  position: {
    x: -68,
    y: 0,
    z: 73.5
  },
  facingAngle: 3.14,
  palette: {
    hair: '#2f3542',
    top: '#3d5a80',
    bottom: '#293241',
    accent: '#e07a5f',
    skin: '#f2cfb6'
  },
  accessory: 'glasses',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Sensei Sakamoto',
      speakerJp: '坂本 先生',
      role: 'Homeroom Teacher, Class 3-B',
      text: 'Good afternoon! This is the Natsukage School District. You can step inside the main entrance behind me to visit Class 3-B, sit at a wooden desk, or inspect the blackboard.',
      jpFlavor: '「こんにちは！夏影第一学園へようこそ。正面玄関から三年B組の教室や廊下に入れますよ。」'
    }]
  })
}, {
  id: 'npc_resident_koji',
  name: 'Koji Tanaka',
  nameJp: '田中 浩二',
  role: 'Minami Colony Resident',
  district: 'residential_district',
  position: {
    x: -8,
    y: 0,
    z: 54.0
  },
  facingAngle: 1.8,
  palette: {
    hair: '#2f3542',
    top: '#486b5c',
    bottom: '#333b48',
    accent: '#e0a94f',
    skin: '#ebcbb2'
  },
  accessory: 'glasses',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Koji Tanaka',
      speakerJp: '田中 浩二',
      role: 'Minami Neighborhood Association',
      text: 'Evening! Here in the Minami Residential Colony, you can visit the Mizuno family house (X: -20, Z: 48.2) or step inside Apartment 204 at the Minami Danchi building (X: -4, Z: 64.5)!',
      jpFlavor: '「南住宅団地では一戸建ての水野家だけでなく、団地アパート204号室（X: -4, Z: 64.5）にも入れるよ！」'
    }]
  })
}, {
  id: 'npc_hilltop_photographer',
  name: 'Renji Fujimoto',
  nameJp: '藤本 蓮司',
  role: 'Hilltop Landscape Photographer',
  district: 'hilltop_viewpoint',
  position: {
    x: -100,
    y: 14.0,
    z: -87.0
  },
  facingAngle: 0.2,
  palette: {
    hair: '#383e4c',
    top: '#7a4930',
    bottom: '#242b38',
    accent: '#e8a849',
    skin: '#f2cfb6'
  },
  accessory: 'cap',
  getDialogue: state => {
    const photoCount = ['item_photo_showa', 'item_photo_arcade', 'item_photo_residential'].filter(id => state.inventoryIds.includes(id)).length;
    if (photoCount >= 2 && state.sideQuests.sq_old_town_photos !== 'completed') {
      return {
        lines: [{
          speaker: 'Renji Fujimoto',
          speakerJp: '藤本 蓮司',
          role: 'Takamiyama Viewpoint Photographer',
          text: `Incredible—you found ${photoCount} vintage photographs hidden around Natsukage-cho! Look at the grain on that 1978 Shotengai festival print!`,
          jpFlavor: '「すごいじゃないか！街に眠っていた懐かしい写真をそんなに集めてくれたんだね！」'
        }],
        onComplete: s => {
          s.sideQuests.sq_old_town_photos = 'completed';
          if (!s.unlockedMemoryIds.includes('mem_hilltop_panorama')) {
            s.unlockedMemoryIds.push('mem_hilltop_panorama');
          }
          return 'Side Quest Complete: Sepia Snapshots of Natsukage!';
        }
      };
    }
    return {
      lines: [{
        speaker: 'Renji Fujimoto',
        speakerJp: '藤本 蓮司',
        role: 'Takamiyama Viewpoint Photographer',
        text: 'You made it up to Takamiyama Summit! Look west toward snow-capped Mount Fuji and east toward Saitama-Shintoshin! Also, if you find vintage photographs hidden around Old Town and the Arcade, bring them here!',
        jpFlavor: '「高見山展望台へようこそ！西には富士山、東にはさいたま新都心の超高層ビル群が見えるぞ！」'
      }],
      onComplete: s => {
        if (s.sideQuests.sq_old_town_photos === 'not_started') {
          s.sideQuests.sq_old_town_photos = 'active';
        }
        if (!s.unlockedMemoryIds.includes('mem_hilltop_panorama')) {
          s.unlockedMemoryIds.push('mem_hilltop_panorama');
          return 'New Memory Unlocked: "Sunset Over Natsukage Panorama" (+ Photo Side Quest Logged)';
        }
        return null;
      }
    };
  }
}, {
  id: 'npc_izakaya_master',
  name: 'Genji Kawamura',
  nameJp: '河村 源治',
  role: 'East Bank Riverside Master',
  district: 'riverfront',
  position: {
    x: 96,
    y: 0,
    z: -2.5
  },
  facingAngle: -1.5,
  palette: {
    hair: '#525864',
    top: '#24344d',
    bottom: '#1c2433',
    accent: '#e05a38',
    skin: '#e8c4a8'
  },
  accessory: 'cap',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Genji Kawamura',
      speakerJp: '河村 源治',
      role: 'Kawadoko Waterfront Pavilion',
      text: 'Crossed one of the three bridges to the East Bank Promenade, eh? Keep heading east along the Grand Expressway to reach Town 2: Saitama-Shintoshin Vice Metropolis & Marina!',
      jpFlavor: '「さらに東へ幹線を飛ばせば、第2都市さいたま新都心とヴァイス湾岸マリーナだ！」'
    }],
    onComplete: s => {
      if (!s.unlockedMemoryIds.includes('mem_river_promenade')) {
        s.unlockedMemoryIds.push('mem_river_promenade');
        return 'New Memory Unlocked: "Three Bridges over the Harukawa"';
      }
      return null;
    }
  })
}, {
  id: 'npc_tower_concierge',
  name: 'Kaori Mizushima',
  nameJp: '水島 香織',
  role: 'Chuo Landmark Tower Concierge',
  district: 'downtown_district',
  position: {
    x: 14,
    y: 0,
    z: -31.8
  },
  facingAngle: 0.0,
  palette: {
    hair: '#1f2433',
    top: '#1e3a5f',
    bottom: '#14243d',
    accent: '#42d9e8',
    skin: '#f6d8c4'
  },
  accessory: 'bowtie',
  getDialogue: state => ({
    lines: [{
      speaker: 'Kaori Mizushima',
      speakerJp: '水島 香織',
      role: 'Chuo Dai-Ichi Tower Reception',
      text: 'Welcome to Chuo Dai-Ichi Landmark Tower! Step through the main doors behind me and take the express elevator to the 15F Offices or the 30F Panorama Sky Deck.',
      jpFlavor: '「中央第一ランドマークタワーへようこそ！館内エレベーターで15階オフィスや30階展望台へ上がれます。」'
    }, {
      speaker: 'Kaori Mizushima',
      speakerJp: '水島 香織',
      role: 'Chuo Dai-Ichi Tower Reception',
      text: state.sideQuests.sq_skyline_panorama === 'completed' ? 'Isn’t the view from the 30th-floor telescope breathtaking? You can see Mount Fuji in the west and the 85m Saitama Mega-Towers in the east!' : 'Be sure to look through the brass telescope on the 30th-floor Sky Deck to take in the entire skyline!',
      jpFlavor: '「30階スカイデッキの望遠鏡から、富士山やさいたま新都心まで一望できますよ。」'
    }],
    onComplete: s => {
      if (s.sideQuests.sq_skyline_panorama === 'not_started') {
        s.sideQuests.sq_skyline_panorama = 'active';
        return 'Side Quest Started: 30th-Floor Skyline Observatory!';
      }
      return null;
    }
  })
}, {
  id: 'npc_hotel_bellhop',
  name: 'Shinichi Hoshino',
  nameJp: '星野 慎一',
  role: 'Hotel Grand Harukawa Bell Captain',
  district: 'riverfront',
  position: {
    x: 112,
    y: 0,
    z: -15.2
  },
  facingAngle: 0.0,
  palette: {
    hair: '#242936',
    top: '#6e2129',
    bottom: '#1f2430',
    accent: '#ffd452',
    skin: '#f4d3bc'
  },
  accessory: 'cap',
  getDialogue: _state => ({
    lines: [{
      speaker: 'Shinichi Hoshino',
      speakerJp: '星野 慎一',
      role: 'Hotel Grand Harukawa',
      text: 'Good evening, and welcome to Hotel Grand Harukawa! Step into our chandelier lobby behind me and use the elevator to visit Deluxe Suite 801 on 8F or the Starlight Sky Lounge on 18F.',
      jpFlavor: '「ホテル春川閣へようこそ！1階ロビー奥のエレベーターから8階特別客室や18階スカイラウンジへどうぞ。」'
    }],
    onComplete: s => {
      if (s.sideQuests.sq_skyline_panorama === 'not_started') {
        s.sideQuests.sq_skyline_panorama = 'active';
        return 'Side Quest Started: 30th-Floor Skyline Observatory!';
      }
      return null;
    }
  })
}];
export function createInitialSaveData() {
  return {
    version: SAVE_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    playerPosition: {
      x: -44,
      y: 0,
      z: 0
    },
    playerRotationY: 0,
    currentDistrict: 'showa_old_town',
    currentInterior: null,
    selectedOutfitId: 'outfit_casual_retro',
    questState: 'not_started',
    sideQuests: {
      sq_bakery_delivery: 'not_started',
      sq_old_town_photos: 'not_started',
      sq_station_parcel: 'not_started',
      sq_shrine_memory: 'not_started',
      sq_special_record: 'not_started',
      sq_skyline_panorama: 'not_started',
      sq_yukata_festival: 'not_started'
    },
    trackedQuestId: 'main',
    navigationTarget: null,
    inventoryIds: [],
    collectedObjectIds: [],
    discoveredLocationIds: ['loc_tasogare_records', 'loc_kissaten_kohaku', 'loc_saitama_sky_tower', 'loc_mount_fuji_peak'],
    unlockedMemoryIds: ['mem_arrival'],
    completedActivityIds: [],
    carState: {
      x: -16.5,
      z: 4.2,
      rotationY: Math.PI / 2
    },
    bicycleState: {
      x: -41.0,
      z: 3.6,
      rotationY: 0.4
    },
    tankState: {
      x: 445.0,
      z: 18.0,
      rotationY: -Math.PI / 2
    },
    helicopterState: {
      x: 475.0,
      y: 0,
      z: -32.0,
      rotationY: 0
    },
    boatState: {
      x: 76.0,
      z: 18.0,
      rotationY: 0
    },
    customRails: [],
    storyFlags: {},
    settings: {
      timeOfDay: 'sunset',
      season: 'summer',
      autoTimeCycle: false,
      rainEnabled: false,
      audioMuted: false,
      audioVolume: 0.78,
      ambientVolume: 0.55,
      radioPlaying: true,
      radioTrackIndex: 0,
      cameraSensitivity: 1.0,
      renderQuality: 'high',
      carSpeedMultiplier: 1.5
    }
  };
}
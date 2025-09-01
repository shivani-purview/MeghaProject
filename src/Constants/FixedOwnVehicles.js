// src/constants/fixedOwnVehicles.js
export const FIXED_OWN_VEHICLES_BY_TYPE = {
  'Tipper': 26,
  'Excavator': 8,
  'Dg Set': 5,
  'Transit Mixer': 8,
  'Boom Placer': 2,
  'Grader': 2,
  'Wheel Loader': 4,
  'Diesel Tanker': 5,
  '40 Feet Low Bed Trailer': 1,
  'Bulldozer': 3,
  'Commercial': 3,
  'Water Tanker': 5,
  'Compactor': 1,
  'Bitumen Sprayer': 2,
  'Tandem Roller': 2,
  'Bus': 1,
  'Mobile Belt Conveyor': 1,
};

export const FIXED_OWN_TOTAL = Object.values(FIXED_OWN_VEHICLES_BY_TYPE).reduce((a,b)=>a+b,0); // 79
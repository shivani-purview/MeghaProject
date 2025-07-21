
export function clientLoginUrl(){
        return `/authorize/v1/login`
}

export function getClientDetailsUrl(){
        return `/getClientDetails`;
}
export function getFuelOverAllStatsUrl(){
        return `/v1/fuelStats`;
}
export function getTotalVehicleDataUrl(){
        return `/v1/total-vehicles`;
}
export function getFuelTheftDataUrl(){
        return `/v1/fuel-theft`;
}
export function getNormsAndConsumptionUrl(){
        return  `/v1/norms-consumption`
}
export function getFuelTheftByVehicleTypeUrl(){
        return `/v1/fuel-theft-by-vehicle-type`;
}
export function getExcessFuelConsumptionUrl(){
        return `/v1/excess-consumption`;
}
export function getLiveDataOwnWithFuelUrl(){
        return `/v1/vehicle-live-data`;
}
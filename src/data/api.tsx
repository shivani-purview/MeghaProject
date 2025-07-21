import axios from "common/axios";
import { clientLoginUrl, getClientDetailsUrl, getExcessFuelConsumptionUrl, getFuelOverAllStatsUrl, getFuelTheftByVehicleTypeUrl, getFuelTheftDataUrl, getLiveDataOwnWithFuelUrl, getNormsAndConsumptionUrl, getTotalVehicleDataUrl } from "./endpoints";

export async function clientLoginApi(payload:any){
    const {data} = await axios.post(clientLoginUrl(), payload);
    return data;
}
export async function getClientDetailsApi(){
    const {data} = await axios.get(getClientDetailsUrl());
    return data;
}
export async function getFuelOverAllStatsApi(payload:any){
    const {data} = await axios.post(getFuelOverAllStatsUrl(), payload);
    return data;
}
export async function getTotalVehicleDataApi(payload:any){
    const {data} = await axios.post(getTotalVehicleDataUrl(), payload);
    return data;
}
export async function getFuelTheftDataApi(payload:any){
    const {data} = await axios.post(getFuelTheftDataUrl(), payload);
    return data;
}
export async function getNormsAndConsumptionApi(payload:any){
    const {data} = await axios.post(getNormsAndConsumptionUrl(), payload);
    return data;
}
export async function getFuelTheftByVehicleTypeApi(payload:any){
    const {data} = await axios.post(getFuelTheftByVehicleTypeUrl(), payload);
    return data;
}
export async function getExcessFuelConsumptionApi(payload:any){
    const {data} = await axios.post(getExcessFuelConsumptionUrl(), payload);
    return data;
}
export async function getLiveDataOwnWithFuelApi(){
    const {data} = await axios.get(getLiveDataOwnWithFuelUrl());
    return data;
}
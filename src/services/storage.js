const KEY='smart-trip-planner-v1';
export const loadTrip=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
export const saveTrip=data=>{try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch{return false}};
export const clearTrip=()=>localStorage.removeItem(KEY);
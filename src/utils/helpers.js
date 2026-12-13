export const uid = () => crypto.randomUUID();
export const money = (amount, currency='L.E.') => { const rates={ 'L.E.':1, USD:0.032, EUR:0.029 }; const symbols={'L.E.':'EGP','USD':'USD','EUR':'EUR'}; return new Intl.NumberFormat('en-US',{style:'currency',currency:symbols[currency]||'EGP',maximumFractionDigits:0}).format((Number(amount)||0)*(rates[currency]||1)); };
export const durationText = (mins=0) => `${Math.floor(mins/60)}h ${mins%60}m`;
export const totalForDay = (activities=[]) => activities.reduce((a,x)=>({cost:a.cost+(Number(x.cost)||0),duration:a.duration+(Number(x.duration)||0)}),{cost:0,duration:0});
export const isFormElement = el => el && (['INPUT','TEXTAREA','SELECT'].includes(el.tagName)||el.isContentEditable);
export const categories=['Transit','Food','Sightseeing','Hotel','Shopping','Other'];
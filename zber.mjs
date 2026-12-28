// Stiahne ceny Lidl a Kaufland z cenyslovensko.sk (MF SR) do ceny.json
import {writeFileSync} from 'node:fs';
const API='https://api.cenyslovensko.sk/api/product-prices/current-day?';
const OBCHODY={35793783:'lidl',35790164:'kaufland'};
const pauza=ms=>new Promise(r=>setTimeout(r,ms));
const za3=new Date(Date.now()+3*864e5).toISOString().slice(0,10);
const von=new Map();
for(let kat=1;kat<=20;kat++){
  for(let page=0;page<60;page++){
    const q=new URLSearchParams({orderBy:'unit_price',sortOrder:'asc',categoryId:kat,groupByVendor:'true',page,size:100});
    const r=await fetch(API+q,{headers:{Accept:'application/json','User-Agent':'osobny-nakupny-zoznam'}});
    if(!r.ok){console.log('kategória',kat,'HTTP',r.status);break}
    const j=await r.json(),a=j.content||[];
    for(const it of a){
      const d=it.productDetails||{};
      for(const v of it.vendors||[]){
        const id=it.companyId||v.companyId,chain=OBCHODY[id];
        if(!chain||v.minPrice==null||!d.productName)continue;
        von.set(chain+'|'+it.productKey,{chain,name:d.productName.trim(),price:v.minPrice,
          size:d.packageSize?{amount:+d.packageSize,unit:String(d.unit).toLowerCase()}:null,
          akciaDo:v.promoTo||null,validTo:za3,
          image:d.picture?`https://img.cenyslovensko.sk/${chain}/${d.picture}`:null});
      }
    }
    await pauza(1000);
    if(!a.length||(page+1)*100>=(j.count||0))break;
  }
}
const offers=[...von.values()];
for(const c of Object.values(OBCHODY)){const n=offers.filter(o=>o.chain===c).length;console.log(c,n);if(!n)process.exit(1)}
writeFileSync('ceny.json',JSON.stringify({generatedAt:new Date().toISOString(),offers}));

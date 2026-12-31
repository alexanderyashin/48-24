"use strict";
// Synthetic integer settlement units. With the circuit enabled, clearing
// is a finite trade cooperative. The earlier pooled case remains a control.
const IndustrialAccounts = (()=>{
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const receipts=()=>({sales:0,sold:0,expense:0,costSold:0,overhead:0,dividends:0});
  const price=(n,g)=>g===4?9+Math.round(n.price[g]/5):
    g===3?3+Math.round(n.price[g]/12):1+Math.round(n.price[g]/100);
  const wage=g=>g===3?1:3;
  function bill(n,p,q) {
    return q*wage(p.out)+sum(p.inputs.map((x,g)=>price(n,g)*Math.ceil(Math.round(x*1000)*q/1000)));
  }
  function create(state,nodes,retention,circuit=null) {
    const {sites,firms}=state;
    const balances=()=>[state.clearing,...(circuit?.balances()??[]),...Object.values(firms).map(f=>f.cash),
      ...Object.values(sites).flatMap(s=>[s.cash,s.job?.escrow??0])];
    if(state.total===null) state.total=sum(balances());
    function check() {
      circuit?.check();
      const values=balances();
      if(!values.every(x=>Number.isSafeInteger(x)&&x>=0) || sum(values)!==state.total)
        throw new Error("Unbalanced settlement");
      for(const n of nodes) for(const g of [3,4]) {
        const lots=sites[n.id].lots[g];
        if(lots.some(x=>x.kg<=0 || x.cost<0 || (x.id && !firms[x.id])) ||
          sum(lots.map(x=>x.kg))!==n.stock[g]) throw new Error("Unbalanced inventory title");
      }
    }
    function pay(wallet,cost) {
      if(!Number.isSafeInteger(cost) || cost<0 || cost>wallet.cash) throw new Error("Unfunded payment");
      wallet.cash-=cost;
      state.clearing+=cost;
    }
    function wages(site,amount) { circuit?.income(site,amount,"wages"); }
    function reset(f) {
      f.month=receipts();
      f.made=0;
    }
    function open(f) {
      const salary=circuit?.workforce?f.payroll:0;
      const charge=circuit?.workforce?f.size*4+salary:f.size*18;
      const due=charge+f.arrears;
      const payment=Math.min(f.cash,due);
      pay(f,payment);
      if(circuit?.workforce) {
        if(payment<salary) throw new Error("Unfunded payroll");
        circuit.income(f.site,salary,"wages",f);
      } else wages(f.site,payment);
      f.month.overhead=charge;
      f.arrears=due-payment;
      f.unpaid=f.arrears?f.unpaid+1:0;
    }
    // Goods are paid on first local use or dispatch. A received shipment
    // has already been paid for. Neither storage nor resale credits the mill.
    function goods(n,g,q,p) {
      const site=sites[n.id], lots=site.lots[g];
      if(q>0) {
        const id=p?.id??null, cost=p?bill(n,p,q):0;
        if(!id && lots.length && !lots.at(-1).id) lots.at(-1).kg+=q;
        else lots.push({id,kg:q,cost});
        return;
      }
      while(q<0) {
        const lot=lots[0];
        if(!lot) throw new Error("Sale without stock");
        const amount=Math.min(-q,lot.kg);
        const basis=amount===lot.kg?lot.cost:Math.floor(lot.cost*amount/lot.kg);
        if(lot.id) {
          const f=firms[lot.id], value=amount*price(n,g);
          state.clearing-=value;
          if(f.closed) site.cash+=value;
          else {
            f.cash+=value;
            f.month.sold+=amount;
            f.month.sales+=value;
            f.month.costSold+=basis;
          }
        }
        lot.kg-=amount;
        lot.cost-=basis;
        q+=amount;
        if(!lot.kg) lots.shift();
      }
    }
    function affordable(n,p,requested) {
      const f=firms[p.id];
      let lo=0, hi=f.arrears?0:requested;
      if (bill(n,p,hi)<=f.cash) lo=hi;
      while(lo<hi) {
        const mid=Math.ceil((lo+hi)/2);
        if(bill(n,p,mid)<=f.cash) lo=mid;
        else hi=mid-1;
      }
      return lo;
    }
    function produce(n,p,requested) {
      const f=firms[p.id], lo=affordable(n,p,requested);
      const cost=bill(n,p,lo);
      pay(f,cost);
      circuit?.income(n.id,lo*wage(p.out),"wages",f);
      f.month.expense+=cost;
      f.made+=lo;
      return lo;
    }
    function settle(f) {
      const a=f.month;
      if(circuit) a.interest=circuit.service(f,f.site);
      const profit=a.sales-a.costSold-a.overhead-(a.interest??0);
      const payout=Math.min(f.cash,Math.floor(Math.max(0,profit)*(100-retention)/100));
      pay(f,payout);
      circuit?.income(f.site,payout,"dividends",f);
      a.dividends=payout;
      f.profit=profit;
      f.loss=profit<0?f.loss+1:0;
      f.retained+=profit-payout;
      return profit;
    }
    return {check,pay,reset,open,goods,produce,settle,wages,affordable};
  }
  return Object.freeze({create,price,bill});
})();
if(typeof module!=="undefined" && module.exports) module.exports=IndustrialAccounts;

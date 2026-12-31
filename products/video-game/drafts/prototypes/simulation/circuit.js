"use strict";
// Separate wallets (pooled by site in v0.2), one trade pool and a funded bank.
// Balances are integer experimental units. A deposit is a claim, not extra cash.
const Circuit = ((Labour,Property)=>{
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const total=(xs,key)=>sum(xs.map(x=>x[key]));
  const valid=x=>Number.isSafeInteger(x) && x>=0;
  const zeros=()=>[0,0,0,0,0];
  const interest=(amount,rate)=>Math.ceil(amount*rate/1200);
  const capital=4000000;
  function verify(ok) {
    if(!ok) throw new Error("Unbalanced monetary circuit");
  }
  function initial(nodes,price,options) {
    const homes={};
    let float=0;
    for(const n of nodes) {
      const basket=sum(n.demand.map((d,g)=>Math.round(30000*d)*price(n,g)));
      float+=basket;
      homes[n.id]={cash:Math.floor(basket*options.wealth/100),income:0,deposit:0,
        weight:Math.max(1,Math.round(n.demand[0]*1000)),ban:0,loan:null};
    }
    return {homes,float,bank:{cash:capital,equity:capital,deposits:0,loans:0}};
  }

  function create(state,nodes,price,options,note,lanes,registry,start) {
    if(!state.money) {
      if(state.total!==null) throw new Error("Missing monetary checkpoint");
      state.money=initial(nodes,price,options);
      state.clearing=state.money.float;
    }
    const workforce=options.labour?Labour.create(state,nodes,lanes,options,note,price):null;
    const family=workforce?.family;
    const property=options.property?Property.create(state,options,family,Labour.divide,note,registry,start):null;
    const entries=Object.entries(state.money.homes);
    const {homes,bank,float}=state.money, people=Object.values(homes);
    const balances=()=>[bank.cash,...people.map(h=>h.cash)];
    function check() {
      workforce?.check();
      property?.verify();
      const contracts=[...(property?[]:people),...Object.values(state.firms),
        ...Object.values(state.sites).map(s=>s.job).filter(Boolean)].filter(x=>x.loan);
      verify(contracts.every(x=>!x.closed && valid(x.loan.left) && x.loan.left>0 &&
        valid(x.loan.slice) && x.loan.slice>0 && valid(x.loan.missed) && x.loan.missed<3));
      verify(people.every(h=>[h.income,h.deposit,h.cash,h.ban].every(valid) && h.income<=h.cash));
      verify([bank.cash,bank.deposits,bank.loans].every(valid) && Number.isSafeInteger(bank.equity));
      const personal=property?sum(people.map(h=>h.loan?.left??0)):0;
      verify(personal+sum(contracts.map(x=>x.loan.left))===bank.loans && total(people,"deposit")===bank.deposits);
      verify(bank.cash+bank.loans===bank.deposits+bank.equity);
    }

    let month, m, local, wallets, householdReport;
    // Cash changes hands at drawdown. Lend against paid-in savings, keep
    // 20% liquid at origination, and cap exposure at four times equity.
    function room() {
      if(!options.credit || (options.freeze!==null && month>=options.freeze && month<options.freeze+12))
        return 0;
      return Math.max(0,Math.min(bank.cash-Math.ceil(bank.deposits/5),
        Math.floor(bank.deposits*.8)-bank.loans,4*bank.equity-bank.loans));
    }
    function draw(wallet,amount,term,category) {
      verify(!wallet.loan && amount>0 && amount<=room());
      bank.cash-=amount;
      bank.loans+=amount;
      wallet.cash+=amount;
      wallet.loan={left:amount,slice:Math.ceil(amount/term),missed:0};
      if(property && category==="consumerCredit") property.openLoan(wallet);
      m[category]+=amount;
    }
    function repay(wallet,principal,fee) {
      verify(valid(principal) && principal<=wallet.loan.left && principal+fee<=wallet.cash);
      wallet.cash-=principal+fee;
      bank.cash+=principal+fee;
      bank.equity+=fee;
      bank.loans-=principal;
      wallet.loan.left-=principal;
      m.principal+=principal;
      m.interest+=fee;
      if(!wallet.loan.left) wallet.loan=null;
    }
    function abandon(wallet,site) {
      if(!wallet.loan) return;
      const loss=wallet.loan.left;
      bank.loans-=loss;
      bank.equity-=loss;
      m.defaults+=loss;
      note(site,"default",{id:wallet.id??null,amount:loss});
      wallet.loan=null;
      wallet.ban=month+13;
    }
    function service(wallet,site) {
      const loan=wallet.loan;
      if(!loan) return 0;
      const fee=interest(loan.left,options.rate);
      const due=Math.min(loan.left,loan.slice);
      const paid=Math.min(wallet.cash,fee);
      const part=Math.min(wallet.cash-paid,due);
      if(!wallet.id) m.houseService+=paid+part;
      repay(wallet,part,paid);
      // Interest is cash-basis. A missed instalment never becomes new money.
      if(wallet.loan) {
        loan.missed=part<due ? loan.missed+1 : 0;
        if(loan.missed===3) abandon(wallet,site);
      }
      return paid;
    }
    function begin(t) {
      month=t;
      m={openingCash:total(people,"cash"),openingDeposits:bank.deposits,openingDebt:bank.loans,
        openingEquity:bank.equity,wages:0,dividends:0,surplus:0,tradeIncome:0,bankIncome:0,
        saved:0,withdrawn:0,blocked:0,consumerCredit:0,projectCredit:0,returned:0,
        principal:0,interest:0,defaults:0,houseService:0,spent:0,
        desired:zeros(),orders:zeros(),bought:zeros(),desiredValue:0,orderValue:0};
      workforce?.start(t);
      local={};
      wallets=new Map();
      for(const n of nodes)
        local[n.id]={raw:0,wages:0,dividends:0,spent:0,orders:0,wants:0,bought:0,credit:0};
      property?.begin(t);
      const walletService=property?.service(m,withdraw);
      for(const [key,h] of entries) {
        const site=workforce?h.site??h.trip.from:key;
        if(!property && h.loan) {
          const due=Math.min(h.loan.left,h.loan.slice)+interest(h.loan.left,options.rate);
          withdraw(h,Math.min(h.deposit,Math.max(0,due-h.cash)));
        }
        const before=h.cash;
        if(!property) service(h,site);
        const disposable=Math.max(0,h.income-(property?(walletService.get(h)??0):before-h.cash));
        const share=workforce?workforce.saving(h):options.saving;
        const deposit=Math.min(h.cash,Math.floor(disposable*share/100));
        h.cash-=deposit;
        h.deposit+=deposit;
        bank.cash+=deposit;
        bank.deposits+=deposit;
        m.saved+=deposit;
        wallets.set(h,{mature:h.deposit-deposit,last:h.income,spent:0});
        h.income=0;
      }
    }
    function withdraw(h,request) {
      const q=Math.min(request,bank.cash);
      bank.cash-=q;
      bank.deposits-=q;
      h.cash+=q;
      h.deposit-=q;
      m.withdrawn+=q;
      return q;
    }
    function move() {
      if(!workforce) return;
      m.fares=0;
      workforce.move((h,fare)=>{
        const withdrawn=withdraw(h,Math.max(0,fare-h.cash+h.income));
        wallets.get(h).mature=Math.max(0,wallets.get(h).mature-withdrawn);
        verify(fare<=h.cash-h.income);
        h.cash-=fare;
        state.clearing+=fare;
        m.fares+=fare;
      });
    }
    // Earnings enter the cash ledger immediately but the next basket only.
    function income(site,amount,category,firm=null) {
      verify(valid(amount) && state.clearing>=amount);
      state.clearing-=amount;
      function credit(h,q) {h.cash+=q;h.income+=q;}
      if(property && firm?.id && category==="dividends") property.payout(firm,amount,credit);
      else if(workforce) workforce.pay(site,amount,category,firm,credit);
      else credit(homes[site],amount);
      m[category]+=amount;
      local[site][category]+=amount;
    }
    function orders(n,wish) {
      const a=local[n.id], prices=wish.map((_,g)=>price(n,g));
      const baskets=workforce?workforce.baskets(n,wish):[{h:homes[n.id],wish}];
      // Settle all withdrawals before offering credit. The limit can only
      // back one order at a time. No loan is drawn for undelivered goods.
      for(const {h,wish:needs} of baskets) {
        const wanted=sum(needs.map((q,g)=>q*prices[g]));
        const drawdown=family && h.role==="worker" && !h.job && h.spell>=3?3:6;
        const request=Math.min(Math.ceil(wallets.get(h).mature/drawdown),Math.max(0,wanted-h.cash+h.income));
        m.blocked+=request-withdraw(h,request);
        m.desiredValue+=wanted;
        a.wants+=needs[4];
      }
      let credit=room();
      const funded=zeros();
      for(const item of baskets) {
        const {h,wish:needs}=item;
        const order=item.order=zeros();
        let budget=h.cash-h.income;
        for(let g=0;g<5;g++) {
          const p=prices[g], own=budget;
          if(g===4 && !h.loan && h.ban<=month) {
            const limit=Math.floor(wallets.get(h).last*.10);
            const principal=Math.min(credit,2*budget,Math.floor(Math.max(0,limit-2)*1200/(100+options.rate)));
            if(Math.ceil(principal/12)+interest(principal,options.rate)<=limit) budget+=principal;
          }
          order[g]=Math.min(needs[g],Math.floor(budget/p));
          budget-=p*order[g];
          credit-=Math.max(0,order[g]*p-own);
          funded[g]+=order[g];
          m.desired[g]+=needs[g];
          m.orders[g]+=order[g];
          m.orderValue+=p*order[g];
        }
      }
      a.orders=funded[4];
      a.baskets=baskets;
      return funded;
    }
    function buy(n,g,q) {
      const a=local[n.id], p=price(n,g);
      Labour.divide(q,a.baskets,item=>item.order[g],({h},qty)=>{
        const cost=qty*p, gap=cost-(h.cash-h.income);
        if(gap>0) {
          verify(g===4);
          draw(h,gap,12,"consumerCredit");
          a.credit+=gap;
        }
        h.cash-=cost;
        if(g===0) family?.purchase(h,qty);
        wallets.get(h).spent+=cost;
      });
      state.clearing+=p*q;
      m.spent+=p*q;
      m.bought[g]+=q;
      a.spent+=p*q;
      if(g===4) a.bought=q;
    }
    // Only the chosen project draws its loan. Before procurement the
    // principal stays inside escrow and can be returned in full.
    function quote(wallet,escrow,gain) {
      if(wallet.loan || wallet.ban>month || wallet.arrears) return 0;
      const loan=Math.min(room(),Math.floor(escrow*.6));
      const burden=Math.ceil(loan/24)+interest(loan,options.rate);
      return gain>=18*burden?loan:0;
    }
    function finance(wallet,job,site) {
      if(!job.borrow) return;
      draw(wallet,job.borrow,24,"projectCredit");
      job.loan=wallet.loan;
      wallet.loan=null;
      note(site,"credit",{id:job.owner,g:job.g,amount:job.borrow});
    }
    function cancel(job) {
      if(!job.loan) return;
      const amount=job.loan.left;
      verify(job.escrow>=amount);
      job.escrow-=amount;
      bank.cash+=amount;
      bank.loans-=amount;
      m.returned+=amount;
      job.loan=null;
    }
    function commission(job,f) {
      if(!job.loan) return;
      verify(!f.loan);
      f.loan=job.loan;
      job.loan=null;
    }

    // The trade cooperative handles primary supply and resale. Its opening
    // working float is finite. Share only realised excess with workers and
    // owners. An unprofitable month pays nothing out of the protected float.
    function distribute(pool,weights,category,operator=null) {
      let left=pool, weight=sum(weights);
      for(const [i,n] of nodes.entries()) {
        const amount=weight?Math.floor(left*weights[i]/weight):0;
        income(n.id,amount,category,operator);
        left-=amount;
        weight-=weights[i];
      }
      verify(!left);
    }
    // Distribute only earned cash after payroll, debt and committed projects.
    // Owners hold a diversified portfolio across the entire network.
    function release(f,amount) {
      f.cash-=amount;
      state.clearing+=amount;
      m.surplus+=amount;
    }
    function finish() {
      const weights=nodes.map(n=>workforce?workforce.weight(n.id):homes[n.id].weight);
      const labour=nodes.map((n,i)=>local[n.id].raw+weights[i]);
      if(options.sweep) {
        let direct=0;
        for(const f of Object.values(state.firms)) {
          if(f.closed || f.loan || f.arrears || state.sites[f.site].job?.owner===f.id) continue;
          const reserve=f.size*320+50000;
          const amount=Math.max(0,Math.min(f.retained,f.cash-reserve));
          if(property && !property.approved(f)) continue;
          f.retained-=amount;
          release(f,amount);
          if(property && amount) {
            direct+=amount;
            f.month.released=amount;
            income(f.site,amount,"dividends",f);
          }
        }
        for(const s of Object.values(state.sites)) release(s,Math.max(0,s.cash-options.fund));
        distribute(m.surplus-direct,weights,"dividends");
      }
      m.tradeIncome=Math.max(0,state.clearing-float);
      const payroll=Math.floor(.75*m.tradeIncome);
      distribute(payroll,labour,"wages");
      distribute(m.tradeIncome-payroll,weights,"dividends","trade");
      m.bankIncome=Math.min(bank.cash,Math.max(0,bank.equity-capital));
      bank.equity-=m.bankIncome;
      bank.cash-=m.bankIncome;
      state.clearing+=m.bankIncome;
      distribute(m.bankIncome,weights,"dividends");
      if(family) {
        const flow=family.finish(nodes,workforce.residents);
        verify(flow.bought===m.bought[0] && flow.earned===flow.paid);
        m.services=flow.earned;
        verify(total(people,"income")===m.wages+m.dividends+m.services);
        householdReport=flow;
      }
      const household=total(people,"cash");
      verify(household===m.openingCash+m.wages+m.dividends+m.withdrawn+m.consumerCredit-
        m.spent-m.saved-m.houseService-(m.fares??0));
      verify(bank.deposits===m.openingDeposits+m.saved-m.withdrawn);
      verify(bank.loans===m.openingDebt+m.consumerCredit+m.projectCredit-m.principal-m.returned-m.defaults);
      verify(bank.equity===m.openingEquity+m.interest-m.defaults-m.bankIncome);
      verify(m.spent<=m.orderValue && m.orderValue<=m.desiredValue);
      return {...m,household,bankCash:bank.cash,deposits:bank.deposits,debt:bank.loans,
        equity:bank.equity,available:room(),houseDebt:sum(people.map(h=>h.loan?.left??0))};
    }
    function report(n) {
      const a=local[n.id], h=homes[n.id];
      if(workforce) {
        const group=workforce.residents(n.id);
        return {income:total(group,"income"),wages:a.wages,spent:a.spent,wants:a.wants,orders:a.orders,
          bought:a.bought,credit:a.credit,cash:total(group,"cash"),savings:total(group,"deposit"),
          debt:sum(group.map(x=>x.loan?.left??0))};
      }
      return {income:h.income,wages:a.wages,spent:a.spent,wants:a.wants,orders:a.orders,
        bought:a.bought,credit:a.credit,cash:h.cash,savings:h.deposit,debt:h.loan?.left??0};
    }
    return {workforce,property,move,households:()=>householdReport,summary:()=>workforce.finish(h=>wallets.get(h).spent),
      balances,check,begin,income,orders,buy,quote,finance,cancel,commission,service,abandon,
      finish,report,raw:(n,g,q)=>{if(g<3) local[n.id].raw+=q;},
      tradeLimit:(n,g,q)=>{
        const limit=g<3?q:Math.min(q,Math.floor(state.clearing/price(n,g)));
        return workforce?workforce.handle(n,limit):limit;
      }};
  }
  return Object.freeze({create,interest});
})(...(typeof module!=="undefined" && module.exports?
  [require("./labour"),require("./property")]:[Labour,Property]));
if(typeof module!=="undefined" && module.exports) module.exports=Circuit;

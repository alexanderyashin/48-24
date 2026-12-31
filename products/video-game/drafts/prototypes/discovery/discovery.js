"use strict";
// Local experiment, one site. Indices count months from September 1911.
// Only the test outcomes have a historical analogue. No historical calendar in the rules.
const Discovery = ((Mail,Window) => {
  const freeze = x => {
    if (x && typeof x === "object" && !Object.isFrozen(x)) {
      Object.values(x).forEach(freeze);
      Object.freeze(x);
    }
    return x;
  };
  const end = 39, treasury = 20;
  // Receipt of a funded brief, not an automatic consequence of regime change.
  const briefs = {
    stations: {at:3, funds:17, note:"Общий заказ станций на экономичное освещение"},
    local:    {at:10, funds:14, note:"Местный заказ на экономичное освещение"},
    repair:   {at:3, funds:6, note:"Приоритет ремонта. Лаборатории оставили малую смету"}
  };
  const supply = {early:5, late:18, none:null};
  const axes = freeze({policy:Object.keys(briefs), wire:Object.keys(supply),
    approach:["study","craft","routine"], precision:["fine","coarse"],
    repeat:["free","busy"], winding:["stable","sag"]});
  const defaults = freeze(Object.fromEntries(Object.entries(axes).map(([k,a]) => [k,a[0]])));
  function config(input) {
    if (!input || typeof input !== "object" || Object.keys(input).some(k => !Object.hasOwn(axes,k)))
      throw new Error("Unknown intervention");
    const result = {...defaults};
    for (const [k,a] of Object.entries(axes)) {
      if (!Object.hasOwn(input,k)) continue;
      if (!a.includes(input[k])) throw new Error("Invalid " + k);
      result[k] = input[k];
    }
    return freeze(result);
  }

  // Competing predictions for the gas-related heat loss in matched pairs.
  // Reference outcome is a qualitative fixture, not a heat solver.
  function distinguish({controlled, resolved, difference}) {
    if (!controlled || !resolved) return null;
    if (difference === "lower") return "geometry";
    if (difference === "same") return "wireOnly";
    return null;  // neither of these two predictions fits
  }
  function reproduce(first, second, interpret=distinguish) {
    if (first.team === second.team || first.batch === second.batch) return false;
    const a = interpret(first);
    return a !== null && a === interpret(second);
  }

  // The chosen question only uses locally encountered symptoms and known techniques.
  // In particular, making a prototype does not entail an explanation.
  function next(path,f) {
    if (path === "routine") return f.vacuum ? null : "vacuum";
    if (!f.gas) return "gas";
    if (path === "study" && !f.compare) return "compare";
    if (path === "study" && !f.confirm) return "confirm";
    if (!f.sample) return f.sag ? "adjust" : "wind";
    if (!f.batch) return "batch";
    return f.delivery ? null : "delivery";
  }
  // [duration, expense, decision]. One booked bench. Successful or not, work costs time and money.
  const tasks = {
    vacuum: [3,2,"Улучшить откачку"],
    gas: [3,2,"Сравнить вакуум и сухой азот"],
    compare: [2,2,"Изменить форму нити при том же диаметре проволоки"],
    confirm: [2,2,"Проверить эффект другой группой на новой партии"],
    wind: [4,3,"Испытать спираль на срок службы и расход энергии"],
    adjust: [4,3,"Исправить шаг витков и повторить испытание"],
    batch: [5,4,"Выпустить пробную партию силами цеха"],
    delivery: [2,1,"Предъявить заказчику и отгрузить первую партию"]
  };
  function availability(p,order,wire) {
    const offer=(role,from=0)=>({site:"works",id:role,roles:[role],from,until:end});
    const offers=[offer("brief",order.at),offer("team"),offer("bench"),offer("power"),offer("vacuum")];
    offers.push(offer("nitrogen"));
    if (wire!==null) offers.push(offer("wire",wire));
    if (p.repeat==="free") offers.push(offer("secondTeam"));
    return offers;
  }
  function run(input={}) {
    const p=config(input), order=briefs[p.policy], wire=supply[p.wire];
    const events=[], facts={}, evidence=[];
    let left=order.funds, t=order.at, stop=null, blocked=null;
    function block(reason,note,job=null,cost=null) {
      blocked={reason,job,cost};
      stop=note;
    }
    const add=(at,id,note,cost=0,start=at) => {
      events.push({at,id,note,cost,start});
      facts[id]=at;
    };
    add(0,"root","Столыпин выжил. Дальнейший заказ — допущение сценария.");
    add(order.at,"brief",order.note + " · " + order.funds + " ед.");
    if (wire !== null) add(wire,"wire","Прибыла партия пластичной вольфрамовой проволоки.");
    events.sort((a,b) => a.at-b.at);
    const offers=availability(p,order,wire);
    const needs=["brief","team","wire","power","bench","vacuum"];
    const check=(id,duration,roles)=>Window.first({site:"works",now:t,until:end,duration,offers,
      routes:[{id,status:"supported",source:"SRC-BRIGHT-1949",needs:roles}]});
    if (p.approach!=="routine") needs.push("nitrogen");
    const opening=check("first-trial",tasks[next(p.approach,facts)][0],needs);
    if (opening.state!=="possible") block("wire","Для этой серии опытов нет проволоки. Заказ и деньги её не заменяют.");
    else {
      t=opening.start;
      add(t,"ready","На месте есть задание, проволока, оснащённая лаборатория и исполнители.");
    }
    while (!stop) {
      const job=next(p.approach,facts);
      if (!job) {
        if (facts.vacuum) block("vacuum","Руководитель закрыл тему после проверки откачки.");
        break;
      }
      const [duration,cost,title]=tasks[job];
      if (job==="confirm" && check(job,duration,[...needs,"secondTeam"]).state!=="possible") {
        block("busy","Независимая группа занята до закрытия программы. Есть только первое наблюдение.");
        break;
      }
      if (cost>left) {
        block("funds",title + ". Требуется " + cost + " ед., осталось " + left + ".",job,cost);
        break;
      }
      if (t+duration>end) {
        block("deadline",title + ". Работа не укладывается в срок программы.",job,cost);
        break;
      }
      const start=t;
      t+=duration;
      left-=cost;
      const record=(id,note) => add(t,id,note,cost,start);
      switch (job) {
        case "vacuum":
          record(job,"В хорошо откачанной лампе колба всё равно темнеет. Одной откачки мало.");
          break;
        case "gas":
          record(job,"В сухом азоте нить теряет меньше вольфрама, но газ отводит тепло. Как сократить потери?");
          break;
        case "compare":
        case "confirm": {
          const second=job==="confirm";
          const obs={team:second?"B":"A",batch:second?2:1,controlled:true,
            resolved:p.precision==="fine",difference:p.precision==="fine"?"lower":null};
          evidence.push(obs);
          if (!distinguish(obs)) {
            record("unresolved","Разброс показаний скрывает разницу. Обе гипотезы остаются.");
            block("precision","Нужен более точный стенд. Неопределённость не доказывает отсутствия эффекта.");
          } else if (!second) {
            record(job,"При той же температуре у тесной спирали потери в газе меньше. Одного диаметра проволоки для объяснения мало.");
          } else if (reproduce(evidence[0],obs)) {
            record(job,"Другая группа повторила сравнение. Для испытанных нитей геометрия влияет на потери в газе.");
          } else {
            record("disagree","Повтор не подтвердил вывод.");
            block("disagree","Нужно разобрать расхождение опытов.");
          }
          break;
        }
        case "wind":
        case "adjust":
          if (job==="wind" && p.winding==="sag")
            record("sag","Витки провисли и соприкоснулись. Образец выбракован.");
          else record("sample",job==="adjust"
            ? "После изменения шага спирали образец выдержал испытание."
            : "Крупная лампа со спиралью в азоте прошла испытание на экономичность и ресурс.");
          break;
        case "batch":
          record(job,"Цех самостоятельно повторил конструкцию на пробной партии.");
          break;
        case "delivery":
          record(job,"Заказчик принял первую партию. Местный сбыт состоялся.");
          break;
        default: throw new Error("Unknown experiment");
      }
    }
    return freeze({version:1,plan:p,through:end,opening,events,facts,evidence,stop,blocked,
      spent:order.funds-left,unspent:left,repairs:treasury-order.funds,capable:!!facts.batch});
  }

  // The only continuation accepted by this experiment is a prospective staffing decision.
  // Replaying is for validation of an imported record, never to rewrite its prefix.
  function restore(data) {
    const expected=run(data.plan);
    if (JSON.stringify(data)!==JSON.stringify(expected)) throw new Error("Incompatible record");
    return expected;
  }
  function advance(snapshot,action) {
    if (snapshot.through!==end || !["keep","disband"].includes(action)) throw new Error("Invalid continuation");
    const keep=action==="keep";
    const note=keep?"Коллектив остался в цехе.":"Коллектив распущен. Протоколы и прежние поставки сохраняются.";
    const event={at:end+1,start:end+1,id:action,note,cost:0};
    return freeze({...snapshot,through:end+1,events:[...snapshot.events,event],
      facts:{...snapshot.facts,[action]:end+1},capable:keep && snapshot.capable});
  }

  // Deliberate, addressed disclosure. No recipe, people or equipment cross this link.
  function report(snapshot,delay=2) {
    const t=snapshot.facts.confirm;
    if (!t) return null;
    const net=Mail.network({actors:["lab","neighbour"],links:[{id:"mail",from:"lab",to:"neighbour",delay}]});
    net.advance(t);
    const lab=net.office("lab"), dest=net.office("neighbour");
    lab.send("mail",lab.issue("lab",[{topic:"coil-loss-in-test",asOf:t,value:true}]));
    net.advance(snapshot.through);
    return dest.read()[0] ?? null;
  }

  // Compare the same workshop under different briefs. Failure is never assigned a fictitious date.
  function contrast(a,b) {
    const x=a.facts.delivery, y=b.facts.delivery;
    if (x && y) return {outcome:"both",delta:x-y};
    return {outcome:x?"onlyA":y?"onlyB":"neither",delta:null};
  }
  function pairs() {
    let backgrounds=[{}];
    for (const [k,values] of Object.entries(axes)) {
      if (k==="policy") continue;
      backgrounds=backgrounds.flatMap(p=>values.map(v=>({...p,[k]:v})));
    }
    return backgrounds.map(p=>{
      const a=run({...p,policy:"stations"}), b=run({...p,policy:"local"});
      return {p,...contrast(a,b),a:a.facts.delivery,b:b.facts.delivery};
    });
  }
  return freeze({run,restore,advance,report,distinguish,reproduce,contrast,pairs,defaults,axes,end,treasury});
})(...(typeof module!=="undefined" && module.exports ?
  [require("../information/information"),require("./opportunity")] : [Information,Opportunity]));
if(typeof module!=="undefined" && module.exports) module.exports=Discovery;

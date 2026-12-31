"use strict";
// Selected evidence before 1911. No parcel, reserve estimate, contract,
// free capacity, prices or operating balances are inferred from this graph.
const Dnieper = (() => {
  const sources = {
    ore:["SRC-IEU-KRYVYI","Kryvyi Rih Iron-ore Basin",
      "https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CK%5CR%5CKryvyiRihIron6oreBasin.htm"],
    fuel:["SRC-IEU-DONETS","Donets Basin",
      "https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CO%5CDonetsBasin.htm"],
    west:["SRC-IEU-KAMIANSKE","Kamianske",
      "https://www.encyclopediaofukraine.com/display.asp?linkpath=pagesKAKamianske"],
    east:["SRC-IEU-DNIPRO","Dnipro",
      "https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CN%5CDnipro.htm"],
    plant:["SRC-IEU-DMK","Dnipro Metallurgical Complex",
      "https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CD%5CN%5CDniproMetallurgicalComplex.htm"],
    rail:["SRC-ESBE-RAIL","ЭСБЕ · Екатерининская железная дорога · 1894",
      "https://ru.wikisource.org/wiki/ЭСБЕ/Екатерининская_железная_дорога"]
  };
  // Entire railway, thousand poods, as printed in the 1894 article.
  const freight=Object.freeze({
    1888:Object.freeze({ore:9620,coal:25571,railAndIronGoods:823}),
    1891:Object.freeze({ore:26967,coal:62762,railAndIronGoods:4278})
  });
  const nodes = {
    kryvyi:{kind:"basin",resource:"iron-ore",name:"Криворожский бассейн",source:"ore"},
    donets:{kind:"basin",resource:"coal",name:"Донецкий бассейн",source:"fuel"},
    kam:{kind:"locality",name:"Каменское",source:"west"},
    eka:{kind:"locality",name:"Екатеринослав",source:"east"},
    dnepr:{kind:"mill",place:"kam",name:"Днепровский завод",by:1889,source:"plant"},
    alex:{kind:"mill",place:"eka",name:"Александровский завод Брянского общества",by:1887,source:"east"}
  };
  // End-to-end access at locality scale, not four direct track segments.
  const access = [
    {from:"kryvyi",to:"kam",source:"west"},{from:"donets",to:"kam",source:"west"},
    {from:"kryvyi",to:"eka",source:"rail"},{from:"donets",to:"eka",source:"rail"}
  ];
  function context(place) {
    const mill = Object.keys(nodes).find(k=>nodes[k].kind==="mill" && nodes[k].place===place);
    const links = access.filter(e=>e.to===place);
    const inputs = new Set(links.map(e=>nodes[e.from].resource));
    if (!mill || !inputs.has("iron-ore") || !inputs.has("coal")) return null;
    return {place,mill,from:links.map(e=>e.from)};
  }
  for(const entry of [...Object.values(sources),...Object.values(nodes),...access]) Object.freeze(entry);
  return Object.freeze({sources:Object.freeze(sources),nodes:Object.freeze(nodes),
    access:Object.freeze(access),freight,context});
})();
if (typeof module !== "undefined" && module.exports) module.exports = Dnieper;

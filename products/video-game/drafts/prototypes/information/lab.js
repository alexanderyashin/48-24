/* Author report. Only the two author fields below may use hidden state. */
"use strict";
const Hearing = ((voyage) => {
  const format = iso => iso.split("-").reverse().join(".");
  function letters(inbox) {
    if (!inbox.length) return "Сообщений о происшествии нет.";
    const lines = new Map();
    for (const {source, claims} of inbox) {
      const by = source === "lighthouse" ? "Смотритель маяка" : "Выживший";
      const text = claims.map(c => c.topic + (c.value ? " затонула" : " прошла мимо")).join(", ");
      lines.set(source, by + " сообщил, что " + text + ".");
    }
    return [...lines.values()].join(" ");
  }
  function resolution({ views, copies, sources, disputes, entries }) {
    const question = views.find(v => v.state === "conflict");
    const approved = views.find(v => v.decision === "accept");
    const ignored = views.some(v => v.ignored);
    const removed = entries.find(e => e.action === "remove");
    const previous = removed ? format(removed.date) + " с баланса сняли " + removed.id + "." :
      "Обе баржи на балансе.";
    const registry = previous + (disputes.length ? " Запись оспорена и сохранена." : "");
    let decision, grounds;
    if (question) {
      decision = "Проверить дело. Новые списания приостановлены.";
      grounds = "Сведения о " + question.id + " противоречат друг другу. Требуется сверка документов.";
    } else if (approved) {
      decision = "Списать " + approved.id + " и подать заявление.";
      grounds = approved.for.length > 1 ? "Два источника согласуются." :
        approved.for[0] === "lighthouse" ? "Принято свидетельство смотрителя маяка." :
          "Владелец счёл показания выжившего достаточными.";
    } else if (views.some(v => v.state === "supported")) {
      decision = "Дождаться подтверждения.";
      grounds = "Для списания требуются два разных источника.";
    } else if (ignored) {
      decision = "Отклонить показания.";
      grounds = "Владелец не доверяет этому свидетелю. Судьба баржи не установлена.";
    } else {
      decision = "Оставить обе баржи на балансе.";
      grounds = "Оснований для списания пока нет.";
    }
    if (copies > sources) grounds += " Перепечатки ссылаются на того же очевидца.";
    return { decision, grounds, registry };
  }
  function insurance(claims) {
    const [claim] = claims;
    if (!claim) return "Заявление не поступало.";
    const filed = format(claim.received) + " принято заявление по " + claim.id + ".";
    return filed + (claim.status === "review" ?
      " " + format(claim.notified) + " получено извещение о споре." : " Выплата не назначена.");
  }
  function run(s, {speech, policy, copies, evidence, mail}) {
    const {timeline} = voyage.run(s, { mode:"loss", carrier:"road", mail,
      hearing:{ speech, policy, copies, evidence } });
    return timeline.map(row => ({
      date: row.date, truth: row.truth, spoken: row.spoken,
      port: row.destination, owner: letters(row.ownerMail), insurer: insurance(row.claims),
      copies: row.copies, sources: row.sources, ...resolution(row),
    }));
  }
  return Object.freeze({ run });
})(typeof module !== "undefined" && module.exports ? require("../four-ports/material") : MaterialVoyage);
if (typeof module !== "undefined" && module.exports) module.exports = Hearing;

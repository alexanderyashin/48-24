"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Clock = require("../clock/clock");
const Detail = require("./detail");

const windowSeat = { awake:true, atWindow:true };
const dock = { inPort:true, onShift:true, facingQuay:true };

test("a worker in Samara leaves overseas traffic entirely statistical", () => {
  const clock = Clock.create(0), overseas = Detail.harbour(clock);
  overseas.worker({ inPort:false, onShift:true, facingQuay:false });
  assert.equal(overseas.read().level, 0);
  assert.equal(clock.peek().at, 1080);
  clock.advanceTo(1079);
  assert.equal(clock.count(), 0);
  clock.advanceTo(1080);
  assert.equal(clock.count(), 1);
  assert.deepEqual(overseas.read(), {
    level:0, value:{ close:1080, arrivals:330 }, localSteps:0, registeredAt:null
  });
});

test("one route, one targeted fact, and a shift use distinct models", () => {
  const clock = Clock.create(0), port = Detail.harbour(clock);
  port.worker({ namedLeg:true });
  assert.deepEqual(port.read().value, { arrival:60, departure:150 });
  assert.equal(port.read().level, 1);
  clock.advanceTo(62);
  port.worker({ checking:true });
  assert.equal(port.read().level, 2);
  assert.deepEqual(port.read().value, { at:62, present:true });
  assert.equal(clock.peek().at, 1080);
  port.worker({ ...dock, facingQuay:false });
  assert.equal(port.read().level, 3);
  assert.equal(clock.peek().at, 90);
  assert.equal(port.read().registeredAt, null);
  clock.advanceTo(99);
  assert.deepEqual(port.read().value, { job:"обмен грузом" });
  port.worker(dock);
  assert.equal(port.read().level, 4);
  assert.deepEqual(port.read().value, { task:"выгрузка", transferred:3 });
  assert.equal(port.read().registeredAt, null); // No invented prior local entry.
  assert.equal(port.read().localSteps, 1);
});

test("only the current dock is detailed and looking away cancels its minute ticks", () => {
  const clock = Clock.create(60), here = Detail.harbour(clock), far = Detail.harbour(clock);
  far.worker({ ...dock, inPort:false });
  here.worker(dock);
  assert.equal(here.read().value.task, "регистрация");
  clock.advanceTo(65);
  assert.equal(here.read().value.task, "выбор причала");
  clock.advanceTo(75);
  assert.equal(here.read().value.task, "лоцман");
  const steps = here.read().localSteps;
  here.worker({ ...dock, facingQuay:false });
  assert.equal(clock.peek().at, 90);
  clock.advanceTo(130);
  assert.equal(here.read().localSteps, steps);
  here.worker(dock);
  assert.equal(here.read().value.task, "погрузка");
  assert.equal(here.read().localSteps, steps + 1);
  here.worker({ ...dock, onShift:false });
  assert.equal(here.read().level, 0);
  assert.equal(clock.peek().at, 1080);
  clock.advanceTo(1080);
  assert.equal(here.read().registeredAt, 60);
  assert.equal(far.read().registeredAt, null);
  assert.equal(far.read().localSteps, 0);
  assert.deepEqual(here.read().value, far.read().value);
});

test("sleep releases both trains and a new look constructs only the current minute", () => {
  const clock = Clock.create(0), rail = Detail.railway(clock);
  rail.passenger(windowSeat);
  clock.advanceTo(2);
  const { own, nearby } = rail.read().value;
  assert.equal(own.head - own.tail, own.length);
  assert.equal(nearby[0].tail - nearby[0].head, nearby[0].length);
  assert.equal(rail.read().steps, 3);
  rail.passenger({ awake:false, atWindow:true });
  assert.equal(rail.read().level, 1);
  assert.deepEqual(rail.read().value, { route:"А → Б", due:1440 });
  assert.equal(clock.peek().at, 1440);
  const before = clock.count();
  clock.advanceTo(482);
  assert.equal(clock.count(), before);
  rail.passenger({ awake:true, atWindow:false });
  assert.equal(rail.read().steps, 3);
  rail.passenger(windowSeat);
  assert.equal(rail.read().steps, 4);
  const continuous = Clock.create(0), other = Detail.railway(continuous);
  other.passenger(windowSeat);
  continuous.advanceTo(482);
  assert.equal(other.read().steps, 483);
  assert.deepEqual(rail.read().value, other.read().value);
  clock.advanceTo(486);
  assert.deepEqual(rail.read().value.nearby, []);
  rail.passenger({ awake:false });
  clock.advanceTo(1440);
  assert.deepEqual(rail.read().value, { station:"Б" });
  assert.equal(clock.pending(), 0);
});

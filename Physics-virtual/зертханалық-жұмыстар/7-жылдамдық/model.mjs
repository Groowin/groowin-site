/* Аспалы жол: кабина түзу арқанмен 0-ден 240 м-ге дейін көтеріледі.
   Сапар — бөліктер тізімі: { v — жылдамдық (м/с), t — ұзақтығы (с) }. */
export const LENGTH = 240, TIME_MAX = 80, LEG_TIME = 20, BEAT = 10, SPEEDS = [0, 1, 2, 3, 4], POINT_TIMES = [20, 40, 60], POINT_STEP = 20, POINT_SPEED = 2;
export const uniform = (v, t) => [{ v, t }];
export const byLegs = (speeds) => speeds.map((v) => ({ v, t: LEG_TIME }));
export const duration = (ride) => ride.reduce((sum, leg) => sum + leg.t, 0);
export const pathAt = (ride, time) => ride.reduce(([s, left], leg) => { const t = Math.min(left, leg.t); return [s + leg.v * t, left - t]; }, [0, Math.max(0, time)])[0];
export const path = (ride) => pathAt(ride, duration(ride));
export const averageSpeed = (ride) => path(ride) / duration(ride);
/* Графиктің сынық сызығы: [уақыт, жол] */
export const corners = (ride, upTo = duration(ride)) => { const ends = ride.reduce((list, leg) => [...list, list.at(-1) + leg.t], [0]); const start = ride[0].t < 1e-3 ? ends[1] : 0; return [...ends.filter((t) => t >= start && t < upTo), upTo].map((t) => [t, pathAt(ride, t)]); };
/* Әр 10 секунд сайын қалған белгілер */
export const beats = (ride, upTo) => Array.from({ length: Math.floor(Math.min(upTo, duration(ride)) / BEAT + 1e-6) + 1 }, (_, i) => [i * BEAT, pathAt(ride, i * BEAT)]);
/* Қолмен жүргізу: бастапқы орын мен әр қадамдағы қозғалыс жаңа бөлік болып жалғанады */
export const handStart = (s) => (s > 0 ? [{ v: s * 1e6, t: 1e-6 }] : [{ v: 0, t: 1e-6 }]);
export const handMove = (ride, s, t) => [...ride, { v: (s - path(ride)) / t, t }];
export const sameRide = (a, b) => a.length === b.length && a.every((leg, i) => leg.v === b[i].v && leg.t === b[i].t);
export const pointsFit = (values) => values.every((s, i) => s === POINT_SPEED * POINT_TIMES[i]);
export const near = (v, target) => Math.abs(v - target) < 1e-6;
export const RIDES = {
  even: uniform(4, 60), uneven: [{ v: 2, t: 20 }, { v: 4, t: 20 }, { v: 6, t: 20 }], fast: uniform(6, 30), slow: uniform(3, 80),
  drawn: uniform(POINT_SPEED, 60), unknown: uniform(5, 40), stop: [{ v: 6, t: 30 }, { v: 0, t: 20 }, { v: 2, t: 30 }],
  first: byLegs([3, 0, 4]), second: byLegs([1, 4, 3]),
};

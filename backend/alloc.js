const key = (h, r, c) => `${h}:${r}:${c}`;

// Greedy fill: at each seat, take from the largest department that differs from the left and front neighbours.
export function allocate(students, halls) {
  const queues = {};
  for (const s of [...students].sort((a, b) => a.roll.localeCompare(b.roll))) (queues[s.dept] ||= []).push(s);
  const taken = {}, seats = [];
  for (const h of halls)
    for (let row = 0; row < h.rows; row++)
      for (let col = 0; col < h.cols; col++) {
        const banned = [taken[key(h._id, row, col - 1)], taken[key(h._id, row - 1, col)]];
        const dept = Object.keys(queues)
          .filter((d) => queues[d].length && !banned.includes(d))
          .sort((a, b) => queues[b].length - queues[a].length)[0];
        if (!dept) continue; // leave the seat empty
        taken[key(h._id, row, col)] = dept;
        seats.push({ student: queues[dept].shift()._id, hall: h._id, row, col });
      }
  return { seats, unseated: Object.values(queues).flat().length };
}

export function breaksRule(seats, deptOf) {
  const at = {};
  for (const s of seats) at[key(s.hall, s.row, s.col)] = deptOf[s.student];
  return seats.some((s) => {
    const d = deptOf[s.student];
    return at[key(s.hall, s.row, s.col + 1)] === d || at[key(s.hall, s.row + 1, s.col)] === d;
  });
}

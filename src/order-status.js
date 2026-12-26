export const transitions = Object.freeze({
  Requested: ["Confirmed", "Cancelled"],
  Confirmed: ["Ready for pickup", "Cancelled"],
  "Ready for pickup": ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
});
export const canTransition = (from, to) =>
  from === to || Boolean(transitions[from]?.includes(to));
export const stockDirection = (from, to) =>
  from === "Requested" && to === "Confirmed"
    ? -1
    : to === "Cancelled" && ["Confirmed", "Ready for pickup"].includes(from)
      ? 1
      : 0;

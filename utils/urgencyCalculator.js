export const calculateUrgency = (ticket) => {
  const aiScore = ticket.aiMeta?.urgencyScore ?? 50;

  // Closed tickets don't continue increasing
  if (ticket.status === "closed") {
    return aiScore;
  }

  const now = Date.now();

  // Open tickets age from creation.
  // In-progress tickets age from when work started.
  const referenceDate =
    ticket.status === "in-progress"
      ? ticket.lastStatusChange || ticket.createdAt
      : ticket.createdAt;

  const hoursOld =
    (now - new Date(referenceDate).getTime()) /
    (1000 * 60 * 60);

  const ageMultiplier =
    ticket.status === "in-progress" ? 0.5 : 2;

  const ageBonus = Math.min(
    Math.floor(hoursOld * ageMultiplier),
    40
  );

  const reopenBonus = (ticket.reopenCount || 0) * 20;

  return Math.min(
    aiScore + ageBonus + reopenBonus,
    100
  );
};
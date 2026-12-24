// The earlier stages insert lessons one by one; the menu order itself is decided here, once.
// Lesson ids stay the same, so saved progress and links are not affected.
{
  const lookup = new Map(LESSONS.map(l => [l.id, l])), planned = [];
  for (const [ids, group] of MENU_ORDER_V5) for (const id of ids) {
    const lesson = lookup.get(id);
    if (!lesson) throw new Error('Menu order: unknown lesson ' + id);
    if (group) lesson.group = group;
    planned.push(lesson);
  }
  const placed = new Set(planned), rest = LESSONS.filter(l => !placed.has(l));
  if (rest.some(l => !l.hero && !l.glossary) || placed.size !== planned.length) throw new Error('Menu order: every lesson needs exactly one place');
  LESSONS.splice(0, LESSONS.length, ...rest.filter(l => l.hero), ...planned, ...rest.filter(l => l.glossary));
}

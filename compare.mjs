// Compare one old row with a complete synthetic supplier revision.
// Unit amounts are integer cents. No external calls or file writes.
export function compare(old, revision) {
  const matches = revision.filter(row => row.sku === old.sku)
  if (!matches.length) return {status:'UNMATCHED'}
  if (matches.length > 1) return {status:'DUPLICATE', rows:matches.map(row => row.line)}
  const [next] = matches
  for (const row of [old,next]) {
    if (typeof row.sku !== 'string' || !row.sku.trim() ||
        ![row.amount,row.count].every(n => Number.isSafeInteger(n) && n > 0))
      return {status:'INVALID'}
  }
  if (['unit','tax','currency'].some(k => !old[k] || old[k] !== next[k]))
    return {status:'BASIS'}
  const a = BigInt(old.amount)*BigInt(next.count)
  const b = BigInt(next.amount)*BigInt(old.count)
  return {
    status: b > a ? 'REVIEW' : next.count !== old.count ? 'PACK' : 'NO_INCREASE',
    change: [(b-a).toString(), a.toString()],
    rows: [old.line,next.line]
  }
}

/** Linhas rótulo/valor; o que a fonte não informa (null) não aparece. */
export function DetailList({ rows }: { rows: [string, string | number | null][] }) {
  return (
    <dl className="flex flex-col divide-y text-sm">
      {rows.map(
        ([label, value]) =>
          value !== null &&
          value !== "" && (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

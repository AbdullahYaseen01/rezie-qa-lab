import { EDGE_CHECKLIST } from "@/lib/defects";

export default function ChecklistPage() {
  return (
    <>
      <div className="kicker">Always test</div>
      <h1>Edge-case checklist.</h1>
      <p className="lede">
        Boundary, calculation, state, error, file, UI, security. Mapped to a test ID when one
        exists. Concurrency against the same claim stays manual until a second authenticated
        session is available.
      </p>
      <div className="sheet">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Category</th>
              <th>Item</th>
              <th>Mapped test</th>
            </tr>
          </thead>
          <tbody>
            {EDGE_CHECKLIST.map((e) => (
              <tr key={e.id}>
                <td className="mono">{e.id}</td>
                <td>{e.category}</td>
                <td>{e.item}</td>
                <td className="mono">{e.mappedTest}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

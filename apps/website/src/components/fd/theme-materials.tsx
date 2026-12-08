import { type MaterialMatrix, materialMatrix } from "../../../../../scripts/theme/materials-matrix";

/**
 * The material matrix of the six themes, the rows `docs/theme-materials.md` writes: each surface role
 * and each control face that borrows a surface, with the material it draws in each theme. It is read
 * from the compiled specs (`scripts/theme/materials-matrix.ts`) when the site builds, so it cannot go
 * stale: a spec change shows here at once, and `check:theme` guards the checked-in page.
 */
export function ThemeMaterialMatrix({ matrix = materialMatrix() }: { matrix?: MaterialMatrix }) {
  return (
    <>
      <MatrixTable head="Role" matrix={matrix} rows={matrix.surfaces} />
      <p>
        Control faces that borrow a surface, with the role they borrow and that role's material:
      </p>
      <MatrixTable head="Control face" matrix={matrix} rows={matrix.lenses} />
    </>
  );
}

function MatrixTable({
  head,
  matrix,
  rows,
}: {
  head: string;
  matrix: MaterialMatrix;
  rows: MaterialMatrix["surfaces"];
}) {
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            <th>{head}</th>
            {matrix.themes.map((theme) => (
              <th key={theme.id}>{theme.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <code>{row.name}</code>
              </td>
              {row.cells.map((cell, index) => (
                <td key={matrix.themes[index]!.id}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

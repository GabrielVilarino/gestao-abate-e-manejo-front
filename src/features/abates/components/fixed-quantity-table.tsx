import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type FixedQuantityRow = {
  key: React.Key;
  category: string;
  inputId: string;
  error?: string;
  children: React.ReactNode;
};

type FixedQuantityTableProps = {
  id: string;
  title: string;
  rows: FixedQuantityRow[];
};

export function FixedQuantityTable({ id, title, rows }: FixedQuantityTableProps) {
  const titleId = `${id}-title`;

  return (
    <section className="space-y-3" aria-labelledby={titleId}>
      <h3 id={titleId} className="text-sm font-semibold text-zinc-900">{title}</h3>
      <div className="overflow-hidden rounded-xl border">
        <Table className="min-w-60" aria-labelledby={titleId}>
          <TableHeader className="bg-zinc-50">
            <TableRow className="hover:bg-zinc-50">
              <TableHead scope="col">Categoria</TableHead>
              <TableHead scope="col" className="w-52">Quantidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.key}>
                <TableHead scope="row" className="h-auto font-medium text-zinc-800">
                  <Label htmlFor={row.inputId}>{row.category}</Label>
                </TableHead>
                <TableCell className="whitespace-normal">
                  {row.children}
                  {row.error ? <p id={`${row.inputId}-error`} className="mt-1 text-sm text-red-600">{row.error}</p> : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

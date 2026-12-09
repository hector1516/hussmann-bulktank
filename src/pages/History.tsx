import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function History() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 p-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Histórico</h1>
        <Button variant="outline" onClick={() => window.location.assign("/")}>Volver</Button>
      </header>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader><CardTitle>Consulta log_bulk_sys</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Desde</Label><Input type="datetime-local" /></div>
            <div><Label>Hasta</Label><Input type="datetime-local" /></div>
          </div>
          <div className="flex gap-3">
            <Button>Consultar</Button>
            <Button variant="outline">Exportar CSV</Button>
          </div>
          <div className="mt-4 text-sm text-neutral-400">Sin resultados aún.</div>
        </CardContent>
      </Card>
    </div>
  );
}
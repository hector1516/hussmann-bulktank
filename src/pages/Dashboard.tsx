import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 p-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Hussmann BulkTank</h1>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => window.location.assign("/settings")}>Configuración</Button>
          <Button variant="outline" onClick={() => window.location.assign("/history")}>Histórico</Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>PLC</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-neutral-500">Estado</p>
            <p className="text-2xl font-medium text-emerald-500">Conectado</p>
            <p className="text-xs text-neutral-400 mt-2">IP: 10.0.0.10 · Última lectura: hace 2s</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>SQL Remoto</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-neutral-500">Estado</p>
            <p className="text-2xl font-medium text-emerald-500">Conectado</p>
            <p className="text-xs text-neutral-400 mt-2">Pendientes de sync: 0</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Cola de Correos</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-neutral-500">Pendientes / Enviados / Fallidos</p>
            <p className="text-2xl font-medium">0 / 12 / 0</p>
            <p className="text-xs text-neutral-400 mt-2">Próximo envío: —</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Alarmas Activas</CardTitle></CardHeader>
          <CardContent>
            <p className="text-neutral-400 text-sm">Sin alarmas activas.</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Daily / Triggers</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm">Daily: <span className="text-emerald-500">Habilitado</span></p>
            <p className="text-sm">Triggers: <span className="text-emerald-500">Habilitado</span></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
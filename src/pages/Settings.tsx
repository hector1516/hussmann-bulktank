import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Settings() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 p-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Configuración</h1>
        <Button variant="outline" onClick={() => window.location.assign("/")}>Volver</Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>PLC (Allen-Bradley)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>IP del PLC</Label><Input placeholder="10.0.0.10" /></div>
            <div><Label>Intervalo polling (ms)</Label><Input placeholder="500" /></div>
            <Button>Probar conexión</Button>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>SQL Remoto</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Connection string</Label><Input placeholder="Server=...;Database=...;User Id=...;Password=..." /></div>
            <Button>Crear tablas si no existen</Button>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>SMTP Alarmas</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Host</Label><Input placeholder="smtp.empresa.com" /></div>
            <div><Label>Puerto</Label><Input placeholder="587" /></div>
            <div><Label>Destinatarios (coma)</Label><Input placeholder="a@a.com, b@a.com" /></div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Anti-burn-in (Kiosk)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Micro-movimiento (px)</Label><Input placeholder="8" /></div>
            <div><Label>Dim tras inactividad (min)</Label><Input placeholder="5" /></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
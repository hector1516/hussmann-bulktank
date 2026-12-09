import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const days = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

export default function Settings() {
  const [tags, setTags] = useState(Array(60).fill("").map((_, i) => `[bulksys]TAG_${i + 1}`));
  const [alarms, setAlarms] = useState(Array(15).fill(null).map(() => ({ tag: "NA", min: "0", max: "100", desc: "" })));
  const [daily, setDaily] = useState(Array(10).fill(null).map(() => ({ tag: "NA", desc: "" })));
  const [triggers, setTriggers] = useState(Array(10).fill(null).map(() => ({ min: "0", max: "100", enable: "N/A", desc: "" })));

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Configuración</h1>
        <Button variant="outline" onClick={() => window.location.assign("/")}>Volver</Button>
      </header>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="flex flex-wrap gap-2">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="tags">Tags (60)</TabsTrigger>
          <TabsTrigger value="alarms">Alarmas (15)</TabsTrigger>
          <TabsTrigger value="daily">Daily (10)</TabsTrigger>
          <TabsTrigger value="triggers">Triggers (10)</TabsTrigger>
          <TabsTrigger value="display">Display</TabsTrigger>
          <TabsTrigger value="mail">Correos</TabsTrigger>
          <TabsTrigger value="burn">Anti-burn</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4 space-y-6">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>PLC (Allen-Bradley)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>IP del PLC</Label><Input placeholder="10.0.0.10" /></div>
              <div><Label>Intervalo polling (ms)</Label><Input placeholder="500" /></div>
              <div className="md:col-span-2"><Button>Probar conexión</Button></div>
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
            <CardHeader><CardTitle>SMTP (compartido: host, puerto, credenciales, destinatarios)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Host</Label><Input placeholder="smtp.empresa.com" /></div>
              <div><Label>Puerto</Label><Input placeholder="587" /></div>
              <div><Label>Usuario</Label><Input placeholder="user@empresa.com" /></div>
              <div><Label>Password</Label><Input type="password" /></div>
              <div className="md:col-span-2"><Label>Destinatarios (coma)</Label><Input placeholder="a@a.com, b@a.com" /></div>
              <div className="flex items-center gap-2"><Switch /><Label>SSL</Label></div>
              <div><Label>Asunto Alarmas</Label><Input placeholder="Alarma BulkTank" /></div>
              <div><Label>Asunto Daily</Label><Input placeholder="Reporte Diario BulkTank" /></div>
              <div><Label>Asunto Triggers</Label><Input placeholder="Trigger BulkTank" /></div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Importar configuración INI (inicial)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-neutral-500">Selecciona la carpeta con los .ini (tags.ini, alarms.ini, daily.ini, triggers.ini, disp.ini, dailyH.ini, smtp_*.ini, sql.ini). Se importarán a la base local.</p>
              <div className="flex gap-3 items-center">
                <Input type="file" multiple accept=".ini" />
                <Button>Importar INI</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tags" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Tags OPC (60) — uno por línea</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                rows={20}
                value={tags.join("\n")}
                onChange={(e) => setTags(e.target.value.split("\n"))}
                className="font-mono text-xs"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alarms" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Alarmas (15)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {alarms.map((a, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                  <Input placeholder={`Tag ${i + 1}`} value={a.tag} onChange={(e) => { const c = [...alarms]; c[i] = { ...c[i], tag: e.target.value }; setAlarms(c); }} />
                  <Input placeholder="Min" value={a.min} onChange={(e) => { const c = [...alarms]; c[i] = { ...c[i], min: e.target.value }; setAlarms(c); }} />
                  <Input placeholder="Max" value={a.max} onChange={(e) => { const c = [...alarms]; c[i] = { ...c[i], max: e.target.value }; setAlarms(c); }} />
                  <Input placeholder="Descripción" value={a.desc} onChange={(e) => { const c = [...alarms]; c[i] = { ...c[i], desc: e.target.value }; setAlarms(c); }} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="daily" className="mt-4 space-y-6">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Daily Mail (10)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {daily.map((d, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <Input placeholder={`Tag ${i + 1}`} value={d.tag} onChange={(e) => { const c = [...daily]; c[i] = { ...c[i], tag: e.target.value }; setDaily(c); }} />
                  <Input placeholder="Descripción" value={d.desc} onChange={(e) => { const c = [...daily]; c[i] = { ...c[i], desc: e.target.value }; setDaily(c); }} />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Agenda semanal</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {days.map((d) => (
                <div key={d} className="grid grid-cols-4 gap-2 items-center">
                  <Label className="font-medium">{d}</Label>
                  <Input placeholder="07:00" />
                  <Input placeholder="13:00" />
                  <div className="flex items-center gap-2"><Switch /><span className="text-xs">Habilitado</span></div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="triggers" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Triggers (10)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {triggers.map((t, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <Input placeholder="Min" value={t.min} onChange={(e) => { const c = [...triggers]; c[i] = { ...c[i], min: e.target.value }; setTriggers(c); }} />
                  <Input placeholder="Max" value={t.max} onChange={(e) => { const c = [...triggers]; c[i] = { ...c[i], max: e.target.value }; setTriggers(c); }} />
                  <Input placeholder="Enable (Y/N/A)" value={t.enable} onChange={(e) => { const c = [...triggers]; c[i] = { ...c[i], enable: e.target.value }; setTriggers(c); }} />
                  <Input placeholder="Descripción" value={t.desc} onChange={(e) => { const c = [...triggers]; c[i] = { ...c[i], desc: e.target.value }; setTriggers(c); }} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Display (16 items + 4 títulos)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-neutral-500">Cada item: X, Y, texto, color hex, On/Off.</p>
              {Array(16).fill(null).map((_, i) => (
                <div key={i} className="grid grid-cols-5 gap-2">
                  <Input placeholder="X" />
                  <Input placeholder="Y" />
                  <Input placeholder={`tag${i + 1}`} />
                  <Input placeholder="ff9900" />
                  <Input placeholder="On/Off" />
                </div>
              ))}
              <div className="pt-4 space-y-2">
                <Label>Títulos de panel (4)</Label>
                {Array(4).fill(null).map((_, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2">
                    <Input placeholder="X" />
                    <Input placeholder="Y" />
                    <Input placeholder={`titulo${i + 1}`} />
                    <Input placeholder="color" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-4">
                <Input placeholder="Intervalo (s)" />
                <Input placeholder="X alarma" />
                <Input placeholder="Y alarma" />
                <Input placeholder="X logo" />
                <Input placeholder="Y logo" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mail" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Reglas de correo (empresa)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div><Label>Max por minuto</Label><Input placeholder="20" /></div>
              <div><Label>Max por hora</Label><Input placeholder="200" /></div>
              <div><Label>Max por día</Label><Input placeholder="1000" /></div>
              <div><Label>Tamaño máx mensaje (KB)</Label><Input placeholder="2048" /></div>
              <div className="md:col-span-3"><Label>Destinatarios por defecto (coma)</Label><Input placeholder="a@a.com, b@a.com" /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="burn" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Anti-burn-in (Kiosk)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Micro-movimiento (px)</Label><Input placeholder="8" /></div>
              <div><Label>Dim tras inactividad (min)</Label><Input placeholder="5" /></div>
              <div><Label>Rotación de paneles (s)</Label><Input placeholder="8" /></div>
              <div className="flex items-center gap-2"><Switch /><Label>Temas alternados</Label></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex gap-3">
        <Button>Guardar configuración</Button>
        <Button variant="outline">Exportar INI</Button>
      </div>
    </div>
  );
}
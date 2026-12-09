import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const trendData = [
  { t: "08:00", t1: 80, t2: 60, t3: 45, t4: 90 },
  { t: "10:00", t1: 82, t2: 62, t3: 44, t4: 91 },
  { t: "12:00", t1: 87, t2: 65, t3: 40, t4: 92 },
  { t: "14:00", t1: 85, t2: 63, t3: 42, t4: 90 },
  { t: "16:00", t1: 88, t2: 66, t3: 39, t4: 93 },
];

const alarmData = [
  { name: "Alm 1", count: 2 }, { name: "Alm 2", count: 0 }, { name: "Alm 3", count: 5 },
  { name: "Alm 4", count: 1 }, { name: "Alm 5", count: 0 },
];

export default function Dashboard() {
  const { theme, setTheme } = useTheme();
  const [values, setValues] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const { listen } = await import("@tauri-apps/api/event");
        const unlisten = await listen<string[]>("plc-values", (e) => setValues(e.payload));
        return () => { unlisten(); };
      } catch {}
    })();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 p-6 transition-colors">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Hussmann BulkTank</h1>
          <p className="text-sm text-neutral-500">Dashboard de monitoreo en tiempo real</p>
        </div>
        <div className="flex gap-3 items-center">
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button variant="outline" onClick={() => window.location.assign("/settings")}>Configuración</Button>
          <Button variant="outline" onClick={() => window.location.assign("/history")}>Histórico</Button>
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "PLC", value: "Conectado", color: "text-emerald-500", sub: "IP: 10.0.0.10 · hace 2s" },
          { label: "SQL Remoto", value: "Conectado", color: "text-emerald-500", sub: "Sync: OK · 0 pendientes" },
          { label: "Cola Correos", value: "0 / 12 / 0", color: "text-blue-500", sub: "pend / enviados / fallidos" },
          { label: "Alarmas", value: "2 activas", color: "text-red-500", sub: "Última: hace 5 min" },
        ].map((k) => (
          <Card key={k.label} className="rounded-2xl shadow-sm">
            <CardContent className="pt-4">
              <p className="text-xs text-neutral-500">{k.label}</p>
              <p className={`text-xl font-semibold ${k.color}`}>{k.value}</p>
              <p className="text-xs text-neutral-400 mt-1">{k.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Tendencia de niveles (%)</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="t1" stroke="#ff9900" name="Tanque 1" />
                <Line type="monotone" dataKey="t2" stroke="#66ff66" name="Tanque 2" />
                <Line type="monotone" dataKey="t3" stroke="#00ccff" name="Tanque 3" />
                <Line type="monotone" dataKey="t4" stroke="#ff66ff" name="Tanque 4" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Alarmas por tipo</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={alarmData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Daily / Triggers</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm">Daily Mail: <span className="text-emerald-500 font-medium">Habilitado</span></p>
            <p className="text-sm">Triggers: <span className="text-emerald-500 font-medium">Habilitado</span></p>
            <p className="text-sm mt-2">Próximo envío daily: 13:35 (Lun)</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader><CardTitle>Kiosk</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm">Monitor secundario: <span className="text-emerald-500 font-medium">Activo</span></p>
            <p className="text-sm">Rotación: 8s · Anti-burn: ON</p>
            <Button className="mt-3" variant="outline" onClick={() => window.location.assign("/?window=kiosk")}>Abrir Kiosk</Button>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm md:col-span-2">
          <CardHeader><CardTitle>Valores PLC en vivo</CardTitle></CardHeader>
          <CardContent>
            {values.length === 0 ? (
              <p className="text-neutral-400 text-sm">Esperando datos del PLC...</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                {values.map((v, i) => (
                  <div key={i} className="rounded-lg bg-neutral-100 dark:bg-neutral-800 px-2 py-1">
                    Tag {i + 1}: <span className="font-mono font-medium">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
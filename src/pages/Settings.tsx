import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EmailList from "@/components/EmailList";

const days = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

export default function Settings() {
  const [tags, setTags] = useState(Array(60).fill("").map((_, i) => `[bulksys]TAG_${i + 1}`));
  const [alarms, setAlarms] = useState(Array(15).fill(null).map(() => ({ tag: "NA", min: "0", max: "100", desc: "" })));
  const [daily, setDaily] = useState(Array(10).fill(null).map(() => ({ tag: "NA", desc: "" })));
  const [triggers, setTriggers] = useState(Array(10).fill(null).map(() => ({ min: "0", max: "100", enable: "N/A", desc: "" })));
  const [emails, setEmails] = useState<string[]>([]);
  const [sqlServer, setSqlServer] = useState("10.188.141.15");
  const [sqlDb, setSqlDb] = useState("BulkTank");
  const [sqlUser, setSqlUser] = useState("sa");
  const [sqlPass, setSqlPass] = useState("");
  const [plcIp, setPlcIp] = useState("");
  const [tagPrefix, setTagPrefix] = useState("");
  const [plcInterval, setPlcInterval] = useState("");
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [smtpSsl, setSmtpSsl] = useState(false);
  const [smtpAsuntoAl, setSmtpAsuntoAl] = useState("");
  const [smtpAsuntoDi, setSmtpAsuntoDi] = useState("");
  const [smtpAsuntoTri, setSmtpAsuntoTri] = useState("");
  const loadDemoIni = async () => {
    const names = ["tags.ini","sql.ini","smtp_al.ini","smtp_di.ini","smtp_tri.ini","alarms.ini","daily.ini","triggers.ini","disp.ini","dailyH.ini","headers.ini"];
    const dt = new DataTransfer();
    for (const n of names) {
      try {
        const res = await fetch(`/confs/${n}`);
        if (!res.ok) continue;
        const blob = await res.blob();
        dt.items.add(new File([blob], n, { type: "text/plain" }));
      } catch {}
    }
    if (dt.files.length) handleImport(dt.files);
  };

  useEffect(() => { loadDemoIni(); }, []);

  const handleImport = async (files: FileList) => {
    for (const f of Array.from(files)) {
      const text = await f.text();
      const name = f.name.toLowerCase();
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l, i, arr) => !(l === "" && i === arr.length - 1));
      if (name === "tags.ini") setTags(lines.map((l) => l.replace(/^\[[^\]]*\]/, "").trim()).filter(Boolean));
      else if (name === "sql.ini") {
        const raw = lines[0] || "";
        const get = (key: string) => {
          const m = raw.match(new RegExp(key + "\\s*=\\s*([^;]+)", "i"));
          return m ? m[1].trim() : "";
        };
        setSqlServer(get("Server|Data Source") || sqlServer);
        setSqlDb(get("Database|Initial Catalog") || sqlDb);
        setSqlUser(get("User Id|User ID|UID") || sqlUser);
        setSqlPass(get("Password|PWD") || sqlPass);
      }
      else if (name === "smtp_al.ini") {
        setSmtpUser(lines[0] || "");
        setSmtpPass(lines[1] || "");
        setSmtpPort(lines[2] || "");
        setSmtpSsl((lines[3] || "").includes("SSL_On"));
        setSmtpHost(lines[4] || "");
        setSmtpAsuntoAl(lines[5] || "");
        setEmails((lines[6] || "").split(",").map((s) => s.trim()).filter(Boolean));
      } else if (name === "smtp_di.ini") {
        setSmtpAsuntoDi(lines[0] || "");
      } else if (name === "smtp_tri.ini") {
        setSmtpAsuntoTri(lines[0] || "");
      } else if (name === "alarms.ini") {
        const parsed: { tag: string; min: string; max: string; desc: string }[] = [];
        for (let i = 0; i < 15; i++) {
          const b = i * 4;
          parsed.push({ tag: lines[b] || "NA", min: lines[b + 1] || "0", max: lines[b + 2] || "100", desc: lines[b + 3] || "" });
        }
        setAlarms(parsed);
      } else if (name === "daily.ini") {
        const parsed: { tag: string; desc: string }[] = [];
        for (let i = 0; i < 10; i++) {
          const b = i * 2;
          parsed.push({ tag: lines[b] || "NA", desc: lines[b + 1] || "" });
        }
        setDaily(parsed);
      } else if (name === "triggers.ini") {
        const parsed: { min: string; max: string; enable: string; desc: string }[] = [];
        for (let i = 0; i < 10; i++) {
          const b = i * 4;
          parsed.push({ min: lines[b] || "0", max: lines[b + 1] || "100", enable: lines[b + 2] || "N/A", desc: lines[b + 3] || "" });
        }
        setTriggers(parsed);
      }
    }
  };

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
          <TabsTrigger value="import">Importar INI</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4 space-y-6">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>PLC (Allen-Bradley)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>IP del PLC</Label><Input placeholder="10.0.0.10" value={plcIp} onChange={(e) => setPlcIp(e.target.value)} /></div>
              <div><Label>Intervalo polling (ms)</Label><Input placeholder="500" value={plcInterval} onChange={(e) => setPlcInterval(e.target.value)} /></div>
              <div className="md:col-span-2"><Label>Prefijo de tag (opcional, ej. bulksys.)</Label><Input placeholder="" value={tagPrefix} onChange={(e) => setTagPrefix(e.target.value)} /></div>
              <div className="md:col-span-2"><p className="text-xs text-neutral-500">En AB directo no se usa tópico RSLinx. El import elimina el prefijo [bulksys] automáticamente.</p></div>
              <div className="md:col-span-2"><Button>Probar conexión</Button></div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>SQL Remoto</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>Servidor (IP)</Label><Input value={sqlServer} onChange={(e) => setSqlServer(e.target.value)} placeholder="10.188.141.15" /></div>
                <div><Label>Base de datos</Label><Input value={sqlDb} onChange={(e) => setSqlDb(e.target.value)} placeholder="BulkTank" /></div>
                <div><Label>Usuario</Label><Input value={sqlUser} onChange={(e) => setSqlUser(e.target.value)} placeholder="sa" /></div>
                <div><Label>Contraseña</Label><Input type="password" value={sqlPass} onChange={(e) => setSqlPass(e.target.value)} /></div>
              </div>
              <div className="flex gap-3">
                <Button onClick={async () => {
                  const cs = `Server=${sqlServer};Database=${sqlDb};User Id=${sqlUser};Password=${sqlPass};`;
                  try {
                    const { invoke } = await import("@tauri-apps/api/core");
                    const res = await invoke<string>("test_sql", { connStr: cs });
                    alert(res);
                  } catch (e) { alert("Error o no disponible en web: " + String(e)); }
                }}>Verificar conexión</Button>
                <Button variant="outline" onClick={async () => {
                  const cs = `Server=${sqlServer};Database=${sqlDb};User Id=${sqlUser};Password=${sqlPass};`;
                  try {
                    const { invoke } = await import("@tauri-apps/api/core");
                    const res = await invoke<string>("ensure_tables", { connStr: cs });
                    alert(res);
                  } catch (e) { alert("Error o no disponible en web: " + String(e)); }
                }}>Crear tablas si no existen</Button>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>SMTP (compartido: host, puerto, credenciales, destinatarios)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Host</Label><Input placeholder="smtp.empresa.com" value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} /></div>
              <div><Label>Puerto</Label><Input placeholder="587" value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} /></div>
              <div><Label>Usuario</Label><Input placeholder="user@empresa.com" value={smtpUser} onChange={(e) => setSmtpUser(e.target.value)} /></div>
              <div><Label>Password</Label><Input type="password" value={smtpPass} onChange={(e) => setSmtpPass(e.target.value)} /></div>
              <div className="md:col-span-2"><Label>Destinatarios</Label><EmailList value={emails} onChange={setEmails} /></div>
              <div className="flex items-center gap-2"><Switch checked={smtpSsl} onCheckedChange={setSmtpSsl} /><Label>SSL</Label></div>
              <div><Label>Asunto Alarmas</Label><Input placeholder="Alarma BulkTank" value={smtpAsuntoAl} onChange={(e) => setSmtpAsuntoAl(e.target.value)} /></div>
              <div><Label>Asunto Daily</Label><Input placeholder="Reporte Diario BulkTank" value={smtpAsuntoDi} onChange={(e) => setSmtpAsuntoDi(e.target.value)} /></div>
              <div><Label>Asunto Triggers</Label><Input placeholder="Trigger BulkTank" value={smtpAsuntoTri} onChange={(e) => setSmtpAsuntoTri(e.target.value)} /></div>
              <div className="md:col-span-3"><Label>Plantilla mensaje Alarmas</Label><Textarea placeholder="Alarma {tag}: {valor} fuera de límite ({min} < {valor} > {max}) - {desc}" rows={3} /></div>
              <div className="md:col-span-3"><Label>Plantilla mensaje Daily</Label><Textarea placeholder="{tag}: {valor} - {desc}" rows={3} /></div>
              <div className="md:col-span-3"><Label>Plantilla mensaje Triggers</Label><Textarea placeholder="Trigger {desc}: {valor}" rows={3} /></div>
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
              <div className="grid grid-cols-5 gap-2 text-xs font-medium text-neutral-500">
                <span>X</span><span>Y</span><span>Tag/Texto</span><span>Color</span><span>Visible</span>
              </div>
              {Array(16).fill(null).map((_, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-center">
                  <Input placeholder="X" />
                  <Input placeholder="Y" />
                  <Input placeholder={`tag${i + 1}`} />
                  <Input type="color" defaultValue="#ff9900" />
                  <div className="flex items-center gap-2"><Switch defaultChecked /><span className="text-xs">Visible</span></div>
                </div>
              ))}
              <div className="pt-4 space-y-2">
                <Label>Títulos de panel (4)</Label>
                <div className="grid grid-cols-4 gap-2 text-xs font-medium text-neutral-500">
                  <span>X</span><span>Y</span><span>Texto</span><span>Color</span>
                </div>
                {Array(4).fill(null).map((_, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2">
                    <Input placeholder="X" />
                    <Input placeholder="Y" />
                    <Input placeholder={`titulo${i + 1}`} />
                    <Input type="color" defaultValue="#ff9900" />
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
        <TabsContent value="import" className="mt-4">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader><CardTitle>Importar archivos INI (configuración inicial)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-neutral-500">Selecciona todos los .ini de la carpeta confs. Se cargarán en los campos correspondientes.</p>
              <Input type="file" multiple accept=".ini" onChange={(e) => { if (e.target.files) handleImport(e.target.files); }} />
              <Button onClick={loadDemoIni}>Cargar INI de ejemplo</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex gap-3">
        <Button onClick={async () => {
          const payload = JSON.stringify({ plcIp, plcInterval, tagPrefix, sqlServer, sqlDb, sqlUser, sqlPass, smtpHost, smtpPort, smtpUser, smtpPass, smtpSsl, smtpAsuntoAl, smtpAsuntoDi, smtpAsuntoTri, tags, alarms, daily, triggers, emails });
          try {
            const { invoke } = await import("@tauri-apps/api/core");
            await invoke("save_settings", { json: payload });
            alert("Guardado");
          } catch (e) { alert("No disponible en web: " + String(e)); }
        }}>Guardar configuración</Button>
        <Button variant="outline">Exportar INI</Button>
      </div>
    </div>
  );
}
import {
  AiBrain01Icon,
  AppStoreIcon,
  BucketIcon,
  ChartColumnIcon,
  Database01Icon,
  File01Icon,
  FirewallIcon,
  Folder01Icon,
  Globe02Icon,
  HardDriveIcon,
  HexagonIcon,
  Link01Icon,
  Rocket01Icon,
  ServerStack01Icon,
  SplitIcon,
  ComputerIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { CSSProperties, ReactNode } from "react";

import { DebianLogo } from "./logos/debian";
import { GithubLogo } from "./logos/github";
import { JellyfinLogo } from "./logos/jellyfin";
import { MysqlLogo } from "./logos/mysql";
import { N8NLogo } from "./logos/n8n";
import { OutlineLogo } from "./logos/outline";
import { PlausibleLogo } from "./logos/plausible";
import { PostgresLogo } from "./logos/postgres";
import { RedisLogo } from "./logos/redis";
import { UbuntuLogo } from "./logos/ubuntu";
import { UmamiLogo } from "./logos/umami";
import { UptimeKumaLogo } from "./logos/uptime-kuma";
import { VaultwardenLogo } from "./logos/vaultwarden";
import { WordpressLogo } from "./logos/wordpress";

// The dashboard's dark tokens (globals.css `.dark`).
export const C = {
  background: "#0f0f0f",
  border: "rgba(255,255,255,0.08)",
  brand: "#3fcf7f",
  card: "#171717",
  chart1: "#e8622a",
  chart2: "#3f9ad6",
  clay: "#f26b32",
  foreground: "#fafafa",
  muted: "#a1a1a1",
  raised: "#1f1f1f",
  secondary: "#262626",
} as const;

const MONO = "'Geist Mono', ui-monospace, monospace";
const SANS = "Inter, system-ui, sans-serif";
const DISPLAY_FONT = "'Host Grotesk', Inter, sans-serif";
const HAIRLINE = `inset 0 0 0 1px ${C.border}`;

export const TILE_W = 480;
export const TILE_H = 368;
const STAGE_H = 228;

// Small parts the illustrations share.
const Dot = ({ color = C.brand }: { color?: string }) => (
  <span style={{ background: color, borderRadius: 99, display: "inline-block", flexShrink: 0, height: 8, width: 8 }} />
);

const Mono = ({ children, color = C.foreground, size = 15 }: { children: ReactNode; color?: string; size?: number }) => (
  <span style={{ color, fontFamily: MONO, fontSize: size, whiteSpace: "nowrap" }}>{children}</span>
);

const Muted = ({ children, size = 14 }: { children: ReactNode; size?: number }) => (
  <span style={{ color: C.muted, fontSize: size, whiteSpace: "nowrap" }}>{children}</span>
);

const Icon = ({ icon, size = 18, color = C.muted }: { icon: IconSvgElement; size?: number; color?: string }) => (
  <HugeiconsIcon color={color} icon={icon} size={size} strokeWidth={1.5} />
);

const Row = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{ alignItems: "center", background: C.raised, borderRadius: 10, boxShadow: HAIRLINE, display: "flex", gap: 10, height: 42, padding: "0 14px", ...style }}>
    {children}
  </div>
);

const Spacer = () => <span style={{ flex: 1 }} />;

const LogoTile = ({ children, size = 56 }: { children: ReactNode; size?: number }) => (
  <span style={{ alignItems: "center", background: C.raised, borderRadius: 12, boxShadow: HAIRLINE, color: C.foreground, display: "flex", height: size, justifyContent: "center", width: size }}>
    {children}
  </span>
);

const logo = (size: number) => ({ height: size, width: size });

// One illustration per service, drawn in the dashboard's own parts.
const Machines = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 380 }}>
    {[
      { cpu: "4 vCPU · 8 GB", name: "web-01", os: <UbuntuLogo {...logo(18)} /> },
      { cpu: "2 vCPU · 4 GB", name: "worker-02", os: <DebianLogo {...logo(18)} /> },
      { cpu: "1 vCPU · 2 GB", name: "staging", os: <UbuntuLogo {...logo(18)} /> },
    ].map((vm) => (
      <Row key={vm.name}>
        {vm.os}
        <Mono>{vm.name}</Mono>
        <Spacer />
        <Muted>{vm.cpu}</Muted>
        <Dot />
      </Row>
    ))}
  </div>
);

const Desktop = () => (
  <div style={{ background: C.raised, borderRadius: 12, boxShadow: HAIRLINE, height: 184, overflow: "hidden", width: 340 }}>
    <div style={{ alignItems: "center", display: "flex", gap: 6, height: 30, padding: "0 12px" }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ background: C.secondary, borderRadius: 99, height: 9, width: 9 }} />
      ))}
      <span style={{ background: C.background, borderRadius: 6, height: 16, marginLeft: 10, width: 170 }} />
    </div>
    <div style={{ background: "radial-gradient(120% 140% at 85% 110%, #3a2318 0%, #1d1512 45%, #121212 100%)", display: "flex", height: 154, position: "relative" }}>
      <div style={{ background: "rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", gap: 8, padding: "12px 8px" }}>
        {[C.clay, C.secondary, C.secondary, C.secondary].map((color, i) => (
          <span key={i} style={{ background: color, borderRadius: 6, height: 18, opacity: i === 0 ? 0.9 : 1, width: 18 }} />
        ))}
      </div>
      <div style={{ background: C.card, borderRadius: 8, boxShadow: HAIRLINE, height: 104, left: 64, position: "absolute", top: 24, width: 200 }}>
        <div style={{ borderBottom: `1px solid ${C.border}`, height: 20 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 12 }}>
          <span style={{ background: C.secondary, borderRadius: 4, height: 8, width: 120 }} />
          <span style={{ background: C.secondary, borderRadius: 4, height: 8, width: 150 }} />
          <span style={{ background: C.secondary, borderRadius: 4, height: 8, width: 90 }} />
        </div>
      </div>
      <div style={{ bottom: 14, position: "absolute", right: 16 }}>
        <UbuntuLogo {...logo(26)} />
      </div>
    </div>
  </div>
);

const Deploys = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 380 }}>
    <Row style={{ background: C.background }}>
      <Mono color={C.muted}>$</Mono>
      <Mono>git push origin main</Mono>
    </Row>
    <Row>
      <GithubLogo {...logo(18)} />
      <Mono>main</Mono>
      <Mono color={C.muted} size={14}>a1f9c2e</Mono>
      <Spacer />
      <Dot />
      <span style={{ color: C.foreground, fontSize: 14 }}>Ready</span>
      <Muted>56s</Muted>
    </Row>
    <Row style={{ opacity: 0.5 }}>
      <GithubLogo {...logo(18)} />
      <Mono>main</Mono>
      <Mono color={C.muted} size={14}>7c03e1b</Mono>
      <Spacer />
      <Muted>2h ago</Muted>
    </Row>
  </div>
);

const APPS = [WordpressLogo, JellyfinLogo, N8NLogo, PlausibleLogo, UmamiLogo, UptimeKumaLogo, VaultwardenLogo, OutlineLogo];
const Apps = () => (
  <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(4, 64px)" }}>
    {APPS.map((AppLogo, i) => (
      <LogoTile key={i} size={64}>
        <AppLogo {...logo(34)} />
      </LogoTile>
    ))}
  </div>
);

const PODS = [
  [1, 1, 1, 0, 1, 0],
  [1, 1, 0, 1, 0, 0],
  [1, 0, 1, 1, 1, 0],
];
const Kubernetes = () => (
  <div style={{ display: "flex", gap: 12 }}>
    {PODS.map((pods, n) => (
      <div key={n} style={{ background: C.raised, borderRadius: 12, boxShadow: HAIRLINE, display: "flex", flexDirection: "column", gap: 12, padding: 14 }}>
        <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
          <Dot />
          <Mono size={14}>node-{n + 1}</Mono>
        </div>
        <div style={{ display: "grid", gap: 7, gridTemplateColumns: "repeat(3, 22px)" }}>
          {pods.map((on, i) => (
            <span key={i} style={{ background: on ? C.chart2 : C.secondary, borderRadius: 6, height: 22, opacity: on ? 0.9 : 1 }} />
          ))}
        </div>
      </div>
    ))}
  </div>
);

// The playground's Thinking mark: a 5×5 grid cut to a disc, in logo clay.
const DOTS = Array.from({ length: 25 }, (_, index) => {
  const x = (index % 5) - 2;
  const y = Math.floor(index / 5) - 2;
  return { distance: Math.hypot(x, y), id: index, x, y };
}).filter((d) => d.distance < 2.5);
const ThinkingDots = ({ size = 24 }: { size?: number }) => (
  <svg fill={C.clay} height={size} viewBox="0 0 24 24" width={size}>
    {DOTS.map((d) => (
      <circle cx={12 + d.x * 5} cy={12 + d.y * 5} key={d.id} opacity={1 - d.distance * 0.24} r="1.8" />
    ))}
  </svg>
);

const Inference = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 360 }}>
    <div style={{ alignSelf: "flex-end", background: C.secondary, borderRadius: 14, color: C.foreground, fontSize: 15, padding: "10px 14px" }}>
      Summarise this support ticket
    </div>
    <div style={{ alignItems: "center", display: "flex", gap: 10 }}>
      <ThinkingDots size={30} />
      <Muted size={15}>Thinking</Muted>
    </div>
    <Row style={{ background: C.background }}>
      <Mono color={C.muted} size={14}>POST</Mono>
      <Mono size={14}>/v1/chat/completions</Mono>
    </Row>
  </div>
);

const Databases = () => (
  <div style={{ display: "flex", gap: 12 }}>
    {[
      { el: <PostgresLogo {...logo(40)} />, name: "Postgres" },
      { el: <MysqlLogo {...logo(40)} color={C.foreground} />, name: "MySQL" },
      { el: <RedisLogo {...logo(40)} />, name: "Redis" },
    ].map((db) => (
      <div key={db.name} style={{ alignItems: "center", background: C.raised, borderRadius: 12, boxShadow: HAIRLINE, display: "flex", flexDirection: "column", gap: 12, justifyContent: "center", padding: "20px 0 16px", width: 112 }}>
        {db.el}
        <span style={{ color: C.foreground, fontSize: 14 }}>{db.name}</span>
      </div>
    ))}
  </div>
);

const Buckets = () => (
  <div style={{ background: C.raised, borderRadius: 12, boxShadow: HAIRLINE, overflow: "hidden", width: 370 }}>
    <div style={{ alignItems: "center", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 10, height: 40, padding: "0 14px" }}>
      <Icon icon={BucketIcon} size={16} />
      <Mono size={14}>assets</Mono>
      <Spacer />
      <span style={{ background: C.secondary, borderRadius: 99, color: C.foreground, fontSize: 12, fontWeight: 500, padding: "2px 8px" }}>S3</span>
    </div>
    {[
      { icon: Folder01Icon, name: "images/", size: "" },
      { icon: File01Icon, name: "logo.svg", size: "24 KB" },
      { icon: File01Icon, name: "backup.tar.gz", size: "1.2 GB" },
    ].map((file) => (
      <div key={file.name} style={{ alignItems: "center", display: "flex", gap: 10, height: 38, padding: "0 14px" }}>
        <Icon icon={file.icon} size={16} />
        <Mono size={14}>{file.name}</Mono>
        <Spacer />
        <Muted size={13}>{file.size}</Muted>
      </div>
    ))}
  </div>
);

const Volumes = () => (
  <div style={{ background: C.raised, borderRadius: 12, boxShadow: HAIRLINE, display: "flex", flexDirection: "column", gap: 14, padding: 18, width: 360 }}>
    <div style={{ alignItems: "center", display: "flex", gap: 10 }}>
      <Icon icon={HardDriveIcon} />
      <Mono>data</Mono>
      <Spacer />
      <Muted>62 of 100 GB</Muted>
    </div>
    <div style={{ background: C.secondary, borderRadius: 99, height: 8, overflow: "hidden" }}>
      <div style={{ background: C.chart2, height: "100%", width: "62%" }} />
    </div>
    <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
      <Icon icon={Link01Icon} size={15} />
      <Muted>Attached to</Muted>
      <Mono size={14}>web-01</Mono>
    </div>
  </div>
);

const TARGETS = ["web-01", "web-02", "web-03"];
const LoadBalancer = () => (
  <div style={{ height: 170, position: "relative", width: 390 }}>
    <svg height={170} style={{ left: 0, position: "absolute", top: 0 }} width={390}>
      <path d="M 52 85 L 132 85" fill="none" stroke="#3a3a3a" strokeWidth={1.5} />
      {[25, 85, 145].map((y) => (
        <path d={`M 188 85 C 222 85, 222 ${y}, 256 ${y}`} fill="none" key={y} stroke="#3a3a3a" strokeWidth={1.5} />
      ))}
      <circle cx={92} cy={85} fill={C.chart2} r={3.5} />
    </svg>
    <span style={{ alignItems: "center", background: C.raised, borderRadius: 99, boxShadow: HAIRLINE, display: "flex", height: 48, justifyContent: "center", left: 4, position: "absolute", top: 61, width: 48 }}>
      <Icon icon={Globe02Icon} size={22} />
    </span>
    <span style={{ alignItems: "center", background: C.raised, borderRadius: 14, boxShadow: HAIRLINE, display: "flex", height: 56, justifyContent: "center", left: 132, position: "absolute", top: 57, width: 56 }}>
      <Icon color={C.foreground} icon={SplitIcon} size={24} />
    </span>
    {TARGETS.map((name, i) => (
      <Row key={name} style={{ height: 36, left: 256, position: "absolute", top: 7 + i * 60, width: 130 }}>
        <Dot />
        <Mono size={14}>{name}</Mono>
      </Row>
    ))}
  </div>
);

const Firewall = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 370 }}>
    {[
      { port: "443", source: "Anywhere" },
      { port: "22", source: "203.0.113.4" },
      { port: "5432", source: "web-01" },
    ].map((rule) => (
      <Row key={rule.port}>
        <span style={{ background: "rgba(63,207,127,0.15)", borderRadius: 99, color: C.brand, fontSize: 12, fontWeight: 500, padding: "2px 8px" }}>Allow</span>
        <Mono>TCP {rule.port}</Mono>
        <Spacer />
        <Muted>{rule.source}</Muted>
      </Row>
    ))}
  </div>
);

// A smooth request curve: two sines, so it reads as traffic, not noise.
const POINTS = Array.from({ length: 25 }, (_, i) => {
  const x = (i / 24) * 360;
  const y = 92 - (Math.sin(i * 0.55) * 14 + Math.sin(i * 0.23 + 1) * 20 + i * 1.6);
  return [x, y] as const;
});
const LINE = POINTS.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const Metrics = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 360 }}>
    <svg height={120} width={360}>
      <defs>
        <linearGradient id="metric-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={C.chart2} stopOpacity={0.35} />
          <stop offset="100%" stopColor={C.chart2} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[30, 60, 90].map((y) => (
        <line key={y} stroke={C.border} strokeDasharray="3 4" x1={0} x2={360} y1={y} y2={y} />
      ))}
      <path d={`${LINE} L 360 120 L 0 120 Z`} fill="url(#metric-fill)" />
      <path d={LINE} fill="none" stroke={C.chart2} strokeWidth={2} />
    </svg>
    <Row style={{ background: C.background, height: 38 }}>
      <Mono color={C.muted} size={13}>12:04:31</Mono>
      <Mono size={13}>GET /api/orders 200</Mono>
      <Spacer />
      <Mono color={C.muted} size={13}>14 ms</Mono>
    </Row>
  </div>
);

export interface Service {
  id: string;
  title: string;
  line: string;
  icon: IconSvgElement;
  art: () => ReactNode;
}

// Names and lines from the dashboard's nav and the product pages.
export const SERVICES: Service[] = [
  { art: Machines, icon: ServerStack01Icon, id: "vms", line: "Linux VMs with NVMe disk and egress included.", title: "Virtual machines" },
  { art: Deploys, icon: Rocket01Icon, id: "deployments", line: "Git push to deploy, with rollbacks.", title: "Deployments" },
  { art: Apps, icon: AppStoreIcon, id: "apps", line: "Launch a ready-made app in minutes.", title: "One-click apps" },
  { art: Kubernetes, icon: HexagonIcon, id: "kubernetes", line: "Managed clusters. You pay for worker nodes only.", title: "Kubernetes" },
  { art: Databases, icon: Database01Icon, id: "databases", line: "Managed Postgres, MySQL and Redis.", title: "Databases" },
  { art: Inference, icon: AiBrain01Icon, id: "inference", line: "OpenAI-compatible. Prompts never train models.", title: "Inference" },
  { art: Buckets, icon: BucketIcon, id: "buckets", line: "S3-compatible storage. Your SDKs work as-is.", title: "Buckets" },
  { art: Desktop, icon: ComputerIcon, id: "desktops", line: "A full Ubuntu desktop in your browser.", title: "Cloud desktops" },
  { art: LoadBalancer, icon: SplitIcon, id: "load-balancers", line: "Spread traffic across your machines.", title: "Load balancers" },
  { art: Volumes, icon: HardDriveIcon, id: "volumes", line: "Persistent SSD volumes that outlive the VM.", title: "Volumes" },
  { art: Firewall, icon: FirewallIcon, id: "firewall", line: "Allow rules for your VMs and databases.", title: "Firewall policies" },
  { art: Metrics, icon: ChartColumnIcon, id: "metrics", line: "Metrics and live logs for your workloads.", title: "Metrics" },
];

/** One service as an ad: its product in miniature, its name, one line. */
export const Tile = ({ service, style }: { service: Service; style?: CSSProperties }) => {
  const Art = service.art;
  return (
    <div style={{ background: C.card, borderRadius: 16, boxShadow: `${HAIRLINE}, 0 30px 60px rgba(0,0,0,0.5)`, display: "flex", flexDirection: "column", fontFamily: SANS, height: TILE_H, overflow: "hidden", width: TILE_W, ...style }}>
      <div style={{ alignItems: "center", background: C.background, borderRadius: 12, boxShadow: HAIRLINE, display: "flex", height: STAGE_H, justifyContent: "center", margin: 10, overflow: "hidden" }}>
        <Art />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "16px 24px 0" }}>
        <div style={{ color: C.foreground, fontFamily: DISPLAY_FONT, fontSize: 30, fontWeight: 450, letterSpacing: "-0.01em", lineHeight: 1.15 }}>{service.title}</div>
        <div style={{ color: C.muted, fontSize: 18, lineHeight: 1.45 }}>{service.line}</div>
      </div>
    </div>
  );
};

export const TILE_GAP = 24;
const COLS = 4;
export const WALL_W = COLS * TILE_W + (COLS - 1) * TILE_GAP;
export const WALL_H = Math.ceil(SERVICES.length / COLS) * (TILE_H + TILE_GAP) - TILE_GAP;

/** Where each tile sits on the wall, row by row. */
export const tileAt = (i: number) => ({
  x: (i % COLS) * (TILE_W + TILE_GAP),
  y: Math.floor(i / COLS) * (TILE_H + TILE_GAP),
});

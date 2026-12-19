import { FAKES, MOCK_API } from './config.mjs';
// Serves dummy API data for the dashboard: generated fakes plus hand-tuned overrides.
import fs from 'node:fs';
const fakes = JSON.parse(fs.readFileSync(FAKES, 'utf8'));
const PERMS = ["workspace.read","resource.write","runtime.connect","secrets.read","secrets.manage","members.manage","audit.read","billing.read","billing.manage","workspace.manage","workspace.transfer","workspace.delete"];
export const WS = { uid: 'ws_northwind', slug: 'northwind', name: 'Northwind Labs', description: 'Product team', is_default: true, member_count: 6, role: 'admin', permissions: PERMS };
const templates = Object.keys(fakes).map((p) => ({ p, re: new RegExp('^' + p.replace(/\{[^}]+\}/g, '[^/]+') + '$') }));
const clone = (v) => JSON.parse(JSON.stringify(v));
export const overrides = {};   // path template -> (fake, url) => body
export const missing = new Set();
export const respond = (method, url) => {
  const { pathname } = new URL(url);
  if (method !== 'GET') return { status: 200, body: { success: true, message: 'ok', data: {} } };
  const t = templates.find((x) => x.re.test(pathname));
  if (!t) { missing.add(pathname); return { status: 404, body: { message: 'not mocked' } }; }
  let body = clone(fakes[t.p]);
  body.success = true; body.message = 'ok';
  if (overrides[t.p]) body = overrides[t.p](body, new URL(url)) ?? body;
  const usd = (v) => { if (Array.isArray(v)) v.forEach(usd); else if (v && typeof v === 'object') for (const k of Object.keys(v)) { if (k === 'exchange_rate') v[k] = 1; else if (/currency$/.test(k) && typeof v[k] === 'string') v[k] = 'USD'; else usd(v[k]); } };
  usd(body);
  return { status: 200, body };
};
overrides['/v1/me'] = (b) => { Object.assign(b.data, { display_name: 'Ada Obi', username: 'ada', email: 'ada@northwind.dev', verified: true, billing_status: 'active', closure_requested_at: null, closure_scheduled_at: null, api_key: null, role: 'user', workspaces: [WS, { ...WS, uid: 'ws_side', slug: 'side-projects', name: 'Side projects', is_default: false, member_count: 1 }] }); };
overrides['/v1/workspaces'] = (b) => { b.data = [WS]; };

// ---- Dashboard: 30 days of believable numbers ----
const noise = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const NOW = Date.now();
const DAYMS = 864e5;
const buckets = (n, endMs, stepMs, scale) => Array.from({ length: n }, (_, i) => {
  const grow = 0.75 + 0.5 * (i / n);
  const deploys = Math.round((10 + 8 * noise(i, 3)) * grow * scale);
  const failed = Math.round(deploys * 0.12 * noise(i, 5));
  return {
    starts_at: new Date(endMs - (n - i) * stepMs).toISOString(),
    deployment_runs_started: deploys, deployment_runs_succeeded: deploys - failed, deployment_runs_failed: failed,
    inbound_bytes: Math.round(18e9 * grow * (0.8 + 0.4 * noise(i, 6)) * scale),
    outbound_bytes: Math.round(31e9 * grow * (0.8 + 0.4 * noise(i, 4)) * scale),
    running_vms: Math.round(14 + 6 * grow + 3 * noise(i, 8)),
    spend_cents: Math.round(5200 * grow * (0.85 + 0.3 * noise(i, 1)) * scale),
  };
});
overrides['/v1/dashboard'] = (b, url) => {
  const range = url.searchParams.get('range') ?? '7d';
  const n = range === '24h' ? 24 : range === '30d' ? 30 : 7;
  const step = range === '24h' ? 36e5 : DAYMS;
  const avail = { available: true, history_starts_at: '2026-01-01T00:00:00Z', reason: null };
  b.data = {
    action_queue: [
      { scope: 'data', title: 'Resize db-primary before the weekend', detail: 'Memory has been above 85% for 3 days', href: '/w/northwind/databases', tone: 'orange' },
      { scope: 'deploy', title: 'Promote web-frontend to production', detail: 'Preview build passed all checks', href: '/w/northwind/deployments', tone: 'cyan' },
      { scope: 'compute', title: 'Restart or remove staging-web', detail: 'Stopped VMs are not serving traffic', href: '/w/northwind/vms', tone: 'orange' },
    ],
    operations: [],
    overview: { active_deployments: 9, asset_storage_used_gib: 312, ready_buckets: 5, ready_databases: 3, running_vms: 21, stopped_vms: 2, storage_allocated_gib: 1200, storage_used_gib: 684, total_buckets: 5, total_databases: 3, total_deployments: 9, total_vms: 23, total_volumes: 8, usage_due_cents: 0 },
    trends: {
      bucket_seconds: step / 1000, range, generated_at: new Date(NOW).toISOString(),
      current: { starts_at: new Date(NOW - n * step).toISOString(), ends_at: new Date(NOW).toISOString(), buckets: buckets(n, NOW, step, 1) },
      previous: { starts_at: new Date(NOW - 2 * n * step).toISOString(), ends_at: new Date(NOW - n * step).toISOString(), buckets: buckets(n, NOW - n * step, step, 0.82) },
      metrics: { deployment_runs: avail, running_vms: avail, spend: avail, traffic: avail },
    },
    warnings: [],
  };
};

// ---- People, activity, wallet ----
export const PEOPLE = [
  { user_uid: 'u_ada', display_name: 'Ada Obi', username: 'ada', role: 'admin', email: 'ada@northwind.dev' },
  { user_uid: 'u_tomi', display_name: 'Tomi Bello', username: 'tomi', role: 'member', email: 'tomi@northwind.dev' },
  { user_uid: 'u_kira', display_name: 'Kira Lane', username: 'kira', role: 'member', email: 'kira@northwind.dev' },
  { user_uid: 'u_sam', display_name: 'Sam Reyes', username: 'sam', role: 'billing', email: 'sam@northwind.dev' },
];
overrides['/v1/workspaces/{workspace_uid}/members'] = (b) => {
  const tpl = b.data[0];
  b.data = PEOPLE.map((p, i) => ({ ...tpl, ...p, uid: `m_${i}`, avatar_url: null, is_current_user: i === 0, status: 'active', invited_by: null, permissions: PERMS }));
};
const ago = (min) => new Date(NOW - min * 60e3).toISOString();
const LOG = [
  ['u_tomi', 'deployment.deploy.success', 'deployment', 'web-frontend', 6],
  ['u_kira', 'database.snapshot.create.success', 'database', 'db-primary', 22],
  ['u_ada', 'vm.resize.success', 'vm', 'worker-03', 48],
  ['u_sam', 'asset_bucket.create.success', 'asset_bucket', 'media-uploads', 95],
  ['u_tomi', 'deployment.restart.success', 'deployment', 'api-gateway', 140],
];
overrides['/v1/audit-logs'] = (b) => {
  const tpl = b.data[0];
  b.data = LOG.map(([u, action, type, name, min], i) => ({ ...tpl, UID: `log_${i}`, UserUID: u, Actor: PEOPLE.find(p => p.user_uid === u).username, ActorType: 'session', Action: action, ResourceType: type, ResourceName: name, Status: 'success', Severity: 'info', CreatedAt: ago(min), Description: '' }));
  if (b.meta) Object.assign(b.meta, { page: 1, total: LOG.length, total_pages: 1 });
};
overrides['/v1/workspaces/{workspace_uid}/billing/wallet'] = (b) => { Object.assign(b.data, { balance_cents: 184250, display_balance_minor: 184250, currency: 'USD', display_currency: 'USD', exchange_rate: 1, payments_sandbox: false }); };

// ---- Resources ----
const rows = (b, list, fn) => { const tpl = b.data[0]; b.data = list.map((x, i) => fn({ ...clone(tpl) }, x, i)); if (b.pagination) Object.assign(b.pagination, { page: 1, total: list.length, total_pages: 1 }); };
const days = (n) => new Date(NOW - n * DAYMS).toISOString();
const VMS = [
  ['api-01', 'running', 4, 8192, 80, 'ubuntu-24-04', 12, 38],
  ['api-02', 'running', 4, 8192, 80, 'ubuntu-24-04', 12, 41],
  ['worker-03', 'running', 8, 16384, 160, 'ubuntu-24-04', 9, 63],
  ['ml-train', 'running', 16, 65536, 500, 'ubuntu-24-04-gpu', 6, 87],
  ['staging-web', 'stopped', 2, 4096, 40, 'debian-12', 21, 22],
  ['bastion', 'running', 1, 2048, 20, 'debian-12', 40, 12],
];
overrides['/v1/vms'] = (b) => rows(b, VMS, (v, [name, st, cpu, mem, disk, img, age, used], i) => Object.assign(v, {
  uid: `vm_${i}`, name, slug: name, status: st, actual_status: st, desired_status: st, display_status: st, vcpu: cpu, memory_mib: mem, disk_gib: disk,
  image_name: img.startsWith('ubuntu') ? 'Ubuntu 24.04' : 'Debian 12', image_slug: img, private_ip: `10.20.0.${11 + i}`, public_ip: `102.89.${40 + i}.${17 + i * 9}`,
  app_hostname: i < 3 ? `${name}.rumpty.app` : null, app_name: null, app_url: i < 3 ? `https://${name}.rumpty.app` : null, app_port: 8080, created_at: days(age), expires_at: null, zone_slug: 'lagos-1', kind: 'persistent',
  plan_slug: cpu >= 16 ? 'c-16' : cpu >= 8 ? 'c-8' : cpu >= 4 ? 'c-4' : cpu >= 2 ? 'c-2' : 'c-1',
  usage: { used_percent: used, used_bytes: disk * used / 100 * 2 ** 30, total_bytes: disk * 2 ** 30, available_bytes: disk * (100 - used) / 100 * 2 ** 30, stale: false, sampled_at: ago(2) },
}));
overrides['/v1/compute/plans'] = (b) => { const tpl = b.data[0]; b.data = [[1,2048],[2,4096],[4,8192],[8,16384],[16,65536]].map(([c,m]) => ({ ...tpl, uid: `plan_c${c}`, slug: `c-${c}`, name: `Compute ${c}`, vcpu: c, memory_mib: m, available: true, kind: 'persistent', zone_slug: 'lagos-1', hourly_price_cents: c * 2, monthly_price_cents: c * 1200 })); };
const DBS = [['db-primary', 'postgres', '17', 'ready', 4, 8192, 200, 30], ['analytics-pg', 'postgres', '16', 'ready', 2, 4096, 100, 18], ['cache', 'redis', '8.0', 'ready', 1, 2048, 10, 11], ['legacy-mysql', 'mysql', '8.4', 'stopped', 1, 2048, 20, 64]];
overrides['/v1/databases'] = (b) => rows(b, DBS, (d, [name, engine, version, st, cpu, mem, disk, age], i) => Object.assign(d, {
  uid: `db_${i}`, name, slug: name, database_name: engine === 'redis' ? undefined : name.replace(/-/g, '_'), engine, version, status: st, display_status: st, vcpu: cpu, cpu_limit_millis: cpu * 1000, memory_mib: mem, storage_gib: disk,
  host: `${name}.db.rumpty.test`, public_access: i === 1, public_port: 25060 + i, port: engine === 'postgres' ? 5432 : engine === 'mysql' ? 3306 : 6379, created_at: days(age), zone_slug: 'lagos-1', plan_slug: `db-${cpu}`, username: 'app', password: '••••••••', connection_string: '', internal_connection_string: '',
}));
overrides['/v1/databases/plans'] = (b) => { const tpl = b.data[0]; b.data = ['postgres','mysql','redis'].flatMap(e => [1,2,4].map(c => ({ ...tpl, uid: `dbp_${e}${c}`, slug: `db-${c}`, name: `Database ${c}`, engine: e, vcpu: c, memory_mib: c * 2048, available: true }))); };
const DEPLOYS = [['web-frontend', 'northwind/web', 'main', 'active', 'ready', 3, 'northwind.dev'], ['api-gateway', 'northwind/api', 'main', 'active', 'ready', 4, 'api.northwind.dev'], ['docs', 'northwind/docs', 'main', 'active', 'ready', 1, 'docs.northwind.dev'], ['billing-worker', 'northwind/billing', 'release', 'building', 'building', 2, null], ['marketing-site', 'northwind/site', 'main', 'idle', 'ready', 1, 'northwind.com']];
overrides['/v1/deployments'] = (b) => rows(b, DEPLOYS, (d, [name, repo, branch, st, run, reps, domain], i) => Object.assign(d, {
  uid: `dep_${i}`, app_uid: null, name, git_repo_full_name: repo, branch, status: st, display_status: st, last_run_status: run, current_replicas: reps, min_replicas: 1, max_replicas: 6,
  custom_domain: domain, default_public_url: `https://${name}.rumpty.app`, public_url: domain ? `https://${domain}` : `https://${name}.rumpty.app`, repo_url: `https://github.com/${repo}`, created_at: days(10 + i * 7), updated_at: ago(30 + i * 120), last_failure: null, crashloop: null, previews: [], git_provider: 'github', app_type: 'service', zone_slug: 'lagos-1', plan_name: 'Standard', plan_slug: 'standard',
}));
overrides['/v1/inference/projects'] = (b) => rows(b, [['support-bot', 'llama-3.3-70b', 3], ['search-rerank', 'qwen3-32b', 1], ['doc-summaries', 'gpt-oss-120b', 2]], (p, [name, model, keys], i) => Object.assign(p, { uid: `inf_${i}`, name, model, key_count: keys, status: 'active', created_at: days(5 + i * 9), endpoint: 'https://chat.rumpty.test/v1' }));

// ---- Detail pages reuse the list rows ----
const listOf = (path) => respond('GET', MOCK_API + path).body.data;
const detail = (listPath) => (b, url) => { const uid = url.pathname.split('/')[3]; const row = listOf(listPath).find((x) => x.uid === uid) ?? listOf(listPath)[0]; b.data = { ...b.data, ...row }; };
overrides['/v1/vms/{uid}'] = detail('/v1/vms');
overrides['/v1/databases/{uid}'] = detail('/v1/databases');
overrides['/v1/deployments/{uid}'] = detail('/v1/deployments');
overrides['/v1/inference/projects/{uid}'] = detail('/v1/inference/projects');

// ---- VM metrics: a lived-in 24h curve ----
overrides['/v1/vms/{uid}/metrics/history'] = (b, url) => {
  const n = 96, step = 15 * 60e3;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / n, day = Math.sin((t - 0.25) * Math.PI * 2);
    return {
      timestamp: new Date(NOW - (n - i) * step).toISOString(),
      cpu_percent: Math.max(4, Math.min(96, 42 + 22 * day + 14 * (noise(i, 2) - 0.5) + (i > 70 && i < 78 ? 25 : 0))),
      memory_percent: 54 + 10 * t + 4 * (noise(i, 3) - 0.5),
      disk_percent: 41 + 6 * t,
      network_rx_bytes: Math.round(2.2e8 * (1.2 + day) * (0.7 + 0.6 * noise(i, 7))),
      network_tx_bytes: Math.round(3.6e8 * (1.2 + day) * (0.7 + 0.6 * noise(i, 9))),
    };
  });
  let rx = 9e11, tx = 1.4e12;
  for (const p of pts) { rx += p.network_rx_bytes; tx += p.network_tx_bytes; p.network_rx_bytes = rx; p.network_tx_bytes = tx; }
  Object.assign(b.data, { available: true, stale: false, unavailable_reason: null, range: url.searchParams.get('range') ?? '24h', step_seconds: step / 1000, points: pts, latest: pts.at(-1) });
};

// ---- A year of deploy activity ----
overrides['/v1/deployments/activity'] = (b) => {
  const out = [];
  for (let d = 364; d >= 0; d--) {
    const date = new Date(NOW - d * DAYMS); const wk = date.getUTCDay();
    const busy = (wk === 0 || wk === 6 ? 0.25 : 1) * (0.4 + 0.9 * (1 - d / 365));
    const r = noise(d, 11);
    if (r > 0.92 * busy + 0.1 && r > 0.35) continue;
    const count = Math.round(r * 14 * busy);
    if (!count) continue;
    const failed = Math.round(count * 0.1 * noise(d, 12));
    out.push({ date: date.toISOString().slice(0, 10), count, succeeded: count - failed, failed });
  }
  b.data = out;
};

// ---- Take 2: catalog, new database, load balancer ----
const TEMPLATES = [
  ['wordpress', 'WordPress', 'cms', 'The blog and site builder behind much of the web.', 600],
  ['ghost', 'Ghost', 'cms', 'Publishing with newsletters and paid memberships.', 600],
  ['n8n', 'n8n', 'automation', 'Workflow automation you can host yourself.', 900],
  ['plausible', 'Plausible', 'analytics', 'Simple, privacy-friendly web analytics.', 900],
  ['umami', 'Umami', 'analytics', 'Lightweight analytics without cookies.', 600],
  ['uptime-kuma', 'Uptime Kuma', 'monitoring', 'Status pages and uptime checks.', 300],
  ['outline', 'Outline', 'productivity', 'A fast wiki and knowledge base for teams.', 900],
  ['vaultwarden', 'Vaultwarden', 'security', 'A light Bitwarden-compatible password server.', 300],
  ['keycloak', 'Keycloak', 'security', 'Single sign-on and identity management.', 1200],
  ['authentik', 'Authentik', 'security', 'An identity provider for your apps.', 900],
  ['forgejo', 'Forgejo', 'developer-tools', 'Self-hosted Git with issues and CI.', 900],
  ['jellyfin', 'Jellyfin', 'media', 'Stream your own media library.', 1200],
  ['rabbitmq', 'RabbitMQ', 'developer-tools', 'A reliable message broker.', 600],
  ['odoo', 'Odoo', 'business', 'ERP, CRM and invoicing in one suite.', 1800],
  ['kaneo', 'Kaneo', 'productivity', 'Minimal project management for small teams.', 300],
  ['authelia', 'Authelia', 'security', 'Two-factor login in front of any app.', 300],
];
overrides['/v1/apps/templates'] = (b) => rows(b, TEMPLATES, (t, [icon, name, category, description, cents]) => Object.assign(t, {
  slug: icon, icon, name, category, description, from_monthly_cents: cents, setup_note: null, env_docs_url: null,
  components: ['app'], component_details: [{ name, plan_slug: 'standard', role: 'app', suffix: '' }], versions: [{ name, version: 'latest' }],
  default_plan_slug: 'standard', recommended_plan_slug: 'standard', db_default_plan_slug: 'db-1',
}));
overrides['/v1/databases/plans'] = (b) => { const tpl = b.data[0]; b.data = ['postgres','mysql','redis'].flatMap(e => [[1,2048,20,1500],[2,4096,40,3000],[4,8192,80,6000]].map(([c,m,disk,price]) => ({ ...tpl, uid: `dbp_${e}${c}`, slug: `db-${c}`, name: `Database ${c}`, engine: e, vcpu: c, cpu_limit_millis: c * 1000, cpu_request_millis: c * 500, memory_mib: m, included_disk_gib: disk, monthly_price_cents: price, hourly_price_cents: Math.round(price / 730), available: true, zone_slug: 'lagos-1' }))); };
overrides['/v1/databases/versions'] = (b) => { const tpl = b.data[0]; b.data = [['postgres','17'],['postgres','16'],['mysql','8.4'],['redis','8.0']].map(([e,v], i) => ({ ...tpl, uid: `dbv_${i}`, engine: e, version: v, available: true, architecture: 'amd64' })); };
const LBS = [['edge-web', 'healthy', 3, 'web.northwind.dev'], ['api-lb', 'healthy', 2, 'api.northwind.dev']];
overrides['/v1/load-balancers'] = (b) => rows(b, LBS, (l, [name, st, n, host], i) => Object.assign(l, { uid: `lb_${i}`, name, slug: name, status: 'ready', last_failure: null, hostname: host, url: `https://${host}`, created_at: days(20 + i * 11), targets: VMS.slice(0, n).map(([vm], j) => ({ vm_name: vm, vm_uid: `vm_${j}`, vm_status: 'running', weight: 1 })) }));
overrides['/v1/load-balancers/{uid}'] = (b, url) => { detail('/v1/load-balancers')(b, url); Object.assign(b.data, { algorithm: 'round_robin', target_port: 8080, target_protocol: 'http', health_check: { healthy_threshold: 2, interval_seconds: 10, path: '/healthz', port: 8080, protocol: 'http', timeout_seconds: 5, unhealthy_threshold: 3 }, allowed_cidrs: ['0.0.0.0/0'], sticky_sessions: { enabled: false, cookie_name: '', ttl_seconds: 0 }, operation_id: null }); };
overrides['/v1/load-balancers/{uid}/health'] = (b, url) => { const lb = listOf('/v1/load-balancers').find(x => x.uid === url.pathname.split('/')[3]) ?? listOf('/v1/load-balancers')[0]; Object.assign(b.data, { status: 'healthy', healthy_targets: lb.targets.length, total_targets: lb.targets.length, unavailable_reason: null, checked_at: ago(1), targets: lb.targets.map(t => ({ vm_name: t.vm_name, vm_uid: t.vm_uid, state: 'healthy', reason: null })) }); };
overrides['/v1/load-balancers/{uid}/traffic'] = (b, url) => {
  const n = 60, step = 60e3;
  b.data = { ...b.data, available: true, unavailable_reason: null, range: url.searchParams.get('range') ?? '1h', step_seconds: 60,
    points: Array.from({ length: n }, (_, i) => ({ timestamp: new Date(NOW - (n - i) * step).toISOString(), requests: Math.round(1800 + 600 * Math.sin(i / 9) + 400 * noise(i, 4)), errors: Math.round(6 * noise(i, 5)) })),
    requests_total: 112400, errors_total: 180, client_errors_total: 120, error_rate: 0.16, avg_latency_ms: 38, rx_bytes: 4.2e9, tx_bytes: 9.8e9 };
};

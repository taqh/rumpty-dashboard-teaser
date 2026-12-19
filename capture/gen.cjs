// Builds fake JSON for every GET path in schema.d.ts, from its TypeScript types.
const DASHBOARD_DIR = process.env.DASHBOARD_DIR || require('path').join(__dirname, '../../rumpty-dashboard');
const ts = require(require('path').join(DASHBOARD_DIR, 'node_modules/typescript'));
const fs = require('fs');
const path = require('path');
const schemaPath = require('path').join(DASHBOARD_DIR, 'src/api/schema.d.ts');
const src = fs.readFileSync(schemaPath, 'utf8');
// collect path keys
const pathKeys = [...src.matchAll(/^    "(\/v1\/[^"]+)": \{/gm)].map(m => m[1]);
const probe = path.join(__dirname, 'probe.ts');
let body = `import type { paths } from "${schemaPath.replace(/\.d\.ts$/, '')}";\n`;
pathKeys.forEach((p, i) => {
  body += `type G${i} = paths["${p}"] extends { get: { responses: { 200: { content: { "application/json": infer R } } } } } ? R : never;\nexport declare const v${i}: G${i};\n`;
});
fs.writeFileSync(probe, body);
const program = ts.createProgram([probe], { strict: true, noEmit: true, skipLibCheck: true });
const checker = program.getTypeChecker();
const sf = program.getSourceFile(probe);
const decls = {};
ts.forEachChild(sf, (n) => { if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) decls[d.name.text] = d; });

const NAMES = ['api-gateway','web-frontend','billing-worker','analytics','media-cdn','auth-service'];
let counter = 0;
const strFor = (key) => {
  const k = (key || '').toLowerCase();
  counter++;
  if (k === 'uid' || k.endsWith('_uid') || k === 'id' || k.endsWith('_id')) return `demo_${k.replace(/_?uid|_?id/,'') || 'x'}_${counter.toString(36)}`;
  if (k.endsWith('_at') || /At$/.test(key || '') || k.includes('date') || k === 'since' || k === 'until' || k === 'timestamp' || k === 'time') return new Date(Date.UTC(2026, 11, 18) - counter * 3600e3).toISOString();
  if (k.includes('email')) return 'ada@example.com';
  if (k === 'slug' || k.endsWith('_slug')) return 'acme';
  if (k.includes('url') || k.includes('href')) return 'https://example.com';
  if (k.includes('domain') || k.includes('hostname') || k === 'host') return 'app.acme.dev';
  if (k.includes('ip') && k.length < 14) return `10.0.${counter % 250}.${(counter*7)%250}`;
  if (k === 'region' || k.endsWith('region')) return 'lagos-1';
  if (k.includes('currency')) return 'USD';
  if (k.includes('username')) return 'ada';
  if (k.includes('display_name') || k === 'full_name') return 'Ada Obi';
  if (k === 'name' || k.endsWith('_name') || k === 'title' || k === 'label') return NAMES[counter % NAMES.length];
  if (k.includes('message') || k.includes('description') || k.includes('reason') || k.includes('summary')) return 'All systems normal';
  if (k.includes('country')) return 'NG';
  if (k.includes('amount') || k.includes('balance') || k.includes('price') || k.includes('cost')) return '42.00';
  return k ? `${k.replace(/_/g,' ')}` : 'value';
};
const numFor = (key) => {
  const k = (key || '').toLowerCase();
  counter++;
  if (k.includes('percent') || k.includes('pct') || k.includes('usage')) return 20 + (counter * 13) % 60;
  if (k.includes('page') && !k.includes('per')) return 1;
  if (k.includes('total') || k.includes('count')) return 12;
  if (k.includes('per_page') || k.includes('limit')) return 50;
  return 1 + (counter * 7) % 40;
};

const build = (type, key, depth) => {
  if (depth > 9) return null;
  const f = type.flags;
  if (f & ts.TypeFlags.Any || f & ts.TypeFlags.Unknown) return {};
  if (f & ts.TypeFlags.StringLiteral) return type.value;
  if (f & ts.TypeFlags.NumberLiteral) return type.value;
  if (f & ts.TypeFlags.BooleanLiteral) return checker.typeToString(type) === 'true';
  if (f & ts.TypeFlags.Null) return null;
  if (f & ts.TypeFlags.String) return strFor(key);
  if (f & ts.TypeFlags.Number) return numFor(key);
  if (f & ts.TypeFlags.Boolean) return false;
  if (type.isUnion()) {
    const parts = type.types.filter(t => !(t.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined)));
    if (parts.length === 0) return null;
    // boolean union = true|false
    if (parts.every(t => t.flags & ts.TypeFlags.BooleanLiteral)) return key && /^(is_|has_|can_|enabled|active|ok|verified)/.test(key) ? true : false;
    return build(parts[0], key, depth + 1);
  }
  if (checker.isArrayType(type) || checker.isTupleType(type)) {
    const el = checker.getTypeArguments(type)[0];
    if (!el) return [];
    return [0,1,2].map(() => build(el, key && key.replace(/s$/, ''), depth + 1));
  }
  if (f & ts.TypeFlags.Object || type.isIntersection()) {
    const out = {};
    const props = checker.getPropertiesOfType(type);
    if (props.length === 0) {
      const idx = checker.getIndexInfosOfType(type)[0];
      if (idx) { out[`${key || 'key'}_a`] = build(idx.type, key, depth+1); }
      return out;
    }
    for (const p of props) {
      const pt = checker.getTypeOfSymbolAtLocation(p, sf);
      out[p.name] = build(pt, p.name, depth + 1);
    }
    return out;
  }
  return null;
};

const result = {};
pathKeys.forEach((p, i) => {
  const d = decls[`v${i}`];
  const t = checker.getTypeAtLocation(d.name);
  if (t.flags & ts.TypeFlags.Never) return;
  counter = i * 31;
  result[p] = build(t, '', 0);
});
fs.writeFileSync(path.join(__dirname, 'fakes.json'), JSON.stringify(result, null, 1));
console.log('paths', pathKeys.length, 'gets', Object.keys(result).length);

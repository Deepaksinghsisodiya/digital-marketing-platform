/**
 * OpenAPI TypeScript Type Generator
 * Reads OpenAPI specification from backend endpoint and updates contracts.
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const API_URL = process.env.API_OPENAPI_URL || 'http://localhost:5201/openapi/v1.json';
const OUTPUT_FILE = resolve(__dirname, '../src/generated-openapi.d.ts');
const SPEC_FILE = resolve(__dirname, '../src/openapi-spec.json');

async function run() {
  console.info(`[contracts] Attempting to fetch OpenAPI spec from: ${API_URL}`);
  try {
    const res = await fetch(API_URL);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    const spec = await res.json();
    console.info(`[contracts] Successfully retrieved OpenAPI spec: ${spec.info?.title || 'API'}`);

    writeFileSync(SPEC_FILE, `${JSON.stringify(spec, null, 2)}\n`, 'utf-8');

    const paths = Object.keys(spec.paths ?? {}).sort();
    const pathUnion = paths.length > 0
      ? paths.map((p) => `  | ${JSON.stringify(p)}`).join('\n')
      : '  | string';

    const banner = `/**\n * Auto-generated OpenAPI Contracts\n * Timestamp: ${new Date().toISOString()}\n */\n\n`;
    const content = `${banner}export type ApiPath =\n${pathUnion};\n\nexport type OpenApiDocument = typeof import("./openapi-spec.json");\n`;
    writeFileSync(OUTPUT_FILE, content, 'utf-8');
    console.info(`[contracts] Written OpenAPI spec and generated types to ${OUTPUT_FILE}`);
  } catch (err) {
    console.warn(`[contracts] Backend not reachable at ${API_URL}. Keeping static contract models. (${err.message})`);
  }
}

run();

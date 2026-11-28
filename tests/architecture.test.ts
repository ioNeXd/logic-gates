import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

function getTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getTsFiles(fullPath));
    } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.svelte'))) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractImports(filePath: string): string[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const importRegex = /(?:import|export)\s+(?:.*?from\s+)?['"]([^'"]+)['"]/g;
  const imports: string[] = [];
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    if (match[1]) imports.push(match[1]);
  }
  return imports;
}

describe('Architecture & Layer Boundaries (docs/ARCHITECTURE.md)', () => {
  const srcRoot = path.resolve(__dirname, '../src');

  it('model layer must not depend on engine, storage, or ui', () => {
    const modelFiles = getTsFiles(path.join(srcRoot, 'model'));
    for (const file of modelFiles) {
      const imports = extractImports(file);
      for (const imp of imports) {
        expect(imp).not.toMatch(/\b(engine|storage|ui)\b/);
      }
    }
  });

  it('engine layer may only depend on model; never ui, storage or DOM', () => {
    const engineFiles = getTsFiles(path.join(srcRoot, 'engine'));
    for (const file of engineFiles) {
      const imports = extractImports(file);
      for (const imp of imports) {
        expect(imp).not.toMatch(/\b(storage|ui)\b/);
      }
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/\b(window|document|HTMLElement|localStorage)\b/);
    }
  });

  it('storage layer may only depend on model; never ui or engine', () => {
    const storageFiles = getTsFiles(path.join(srcRoot, 'storage'));
    for (const file of storageFiles) {
      const imports = extractImports(file);
      for (const imp of imports) {
        expect(imp).not.toMatch(/\b(engine|ui)\b/);
      }
    }
  });

  it('no layer except ui/main should import UI components', () => {
    const nonUiDirs = ['model', 'engine', 'storage', 'i18n', 'templates'];
    for (const dir of nonUiDirs) {
      const files = getTsFiles(path.join(srcRoot, dir));
      for (const file of files) {
        const imports = extractImports(file);
        for (const imp of imports) {
          expect(imp).not.toMatch(/\bui\b/);
        }
      }
    }
  });
});

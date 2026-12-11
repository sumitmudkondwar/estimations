import { existsSync, readFileSync, mkdirSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

// Synchronous read/modify/atomic-replace keeps mutations serial within one Node process.
export class JsonStore {
  constructor(file) { this.file = file; }
  all() {
    if (!existsSync(this.file)) return [];
    const records = JSON.parse(readFileSync(this.file, 'utf8').replace(/^\uFEFF/, ''));
    if (!Array.isArray(records)) throw new Error('Invalid data store');
    return records.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }
  get(id) {
    const record = this.all().find(record => record.id === id);
    if (!record) throw Object.assign(new Error(`Record not found: ${id}`), { status: 404 });
    return record;
  }
  write(records) {
    mkdirSync(path.dirname(this.file), { recursive: true });
    const temporary = `${this.file}.${randomUUID()}.tmp`;
    try {
      writeFileSync(temporary, JSON.stringify(records, null, 2));
      renameSync(temporary, this.file);
    } finally {
      rmSync(temporary, { force: true });
    }
  }
  save(fields, id) {
    const records = this.all();
    const previous = id ? records.find(record => record.id === id) : null;
    if (id && !previous) throw Object.assign(new Error(`Record not found: ${id}`), { status: 404 });
    const now = new Date().toISOString();
    const record = { ...fields, id: id || randomUUID(), createdAt: previous?.createdAt || now, updatedAt: now };
    this.write([...records.filter(item => item.id !== id), record]);
    return record;
  }
  delete(id) {
    this.get(id);
    this.write(this.all().filter(record => record.id !== id));
  }
}

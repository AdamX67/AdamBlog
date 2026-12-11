import 'dotenv/config';
import {createClient, type SupabaseClient} from '@supabase/supabase-js';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {type Request, type Response} from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type BugAppTarget = 'Personal Site' | 'Castale' | 'Snakebyte';
type BugSeverity = 'Low' | 'Medium' | 'High';
type BugStatus = 'Open' | 'Resolved';

interface BugReport {
  id: string;
  appTarget: BugAppTarget;
  title: string;
  description: string;
  severity: BugSeverity;
  status: BugStatus;
  reporterName: string;
  pageUrl: string;
  createdAt: string;
}

interface SupabaseBugRow {
  id: string;
  app_target: BugAppTarget;
  title: string;
  description: string;
  severity: BugSeverity;
  status: BugStatus;
  reporter_name: string;
  page_url: string;
  created_at: string;
}

const VALID_TARGETS: ReadonlySet<string> = new Set([
  'Personal Site',
  'Castale',
  'Snakebyte',
]);
const VALID_SEVERITIES: ReadonlySet<string> = new Set(['Low', 'Medium', 'High']);
const VALID_STATUSES: ReadonlySet<string> = new Set(['Open', 'Resolved']);

const supabaseUrl =
  process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_ANON_KEY?.trim() ||
  process.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {persistSession: false, autoRefreshToken: false},
      })
    : null;

const memoryBugs: BugReport[] = [];
const sseClients = new Set<Response>();

function mapRowToBug(row: SupabaseBugRow): BugReport {
  return {
    id: row.id,
    appTarget: VALID_TARGETS.has(row.app_target) ? row.app_target : 'Personal Site',
    title: row.title,
    description: row.description,
    severity: VALID_SEVERITIES.has(row.severity) ? row.severity : 'Medium',
    status: VALID_STATUSES.has(row.status) ? row.status : 'Open',
    reporterName: row.reporter_name || 'Anonymous',
    pageUrl: row.page_url || '',
    createdAt: row.created_at,
  };
}

function broadcastEvent(event: string, data: unknown): void {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

if (supabase) {
  supabase
    .channel('bug_reports_live')
    .on(
      'postgres_changes',
      {event: 'INSERT', schema: 'public', table: 'bug_reports'},
      (payload) => {
        if (payload.new) {
          broadcastEvent('bug_created', mapRowToBug(payload.new as SupabaseBugRow));
        }
      },
    )
    .on(
      'postgres_changes',
      {event: 'UPDATE', schema: 'public', table: 'bug_reports'},
      (payload) => {
        if (payload.new) {
          broadcastEvent('bug_updated', mapRowToBug(payload.new as SupabaseBugRow));
        }
      },
    )
    .subscribe();
}

function sanitizePageUrl(raw: unknown): string {
  if (typeof raw !== 'string') {
    return '';
  }
  const trimmed = raw.trim().slice(0, 200);
  if (
    trimmed === '' ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '';
}

async function listBugReports(): Promise<BugReport[]> {
  if (supabase) {
    const {data, error} = await supabase
      .from('bug_reports')
      .select(
        'id, app_target, title, description, severity, status, reporter_name, page_url, created_at',
      )
      .order('created_at', {ascending: false})
      .limit(50);

    if (error) {
      console.error('Supabase bug_reports select error:', error.message);
      throw new Error('Failed to load bug reports');
    }

    return ((data ?? []) as SupabaseBugRow[]).map(mapRowToBug);
  }

  return [...memoryBugs].slice(0, 50);
}

async function createBugReport(input: {
  appTarget: BugAppTarget;
  title: string;
  description: string;
  severity: BugSeverity;
  reporterName: string;
  pageUrl: string;
}): Promise<BugReport> {
  if (supabase) {
    const {data, error} = await supabase
      .from('bug_reports')
      .insert({
        app_target: input.appTarget,
        title: input.title,
        description: input.description,
        severity: input.severity,
        status: 'Open',
        reporter_name: input.reporterName,
        page_url: input.pageUrl,
      })
      .select(
        'id, app_target, title, description, severity, status, reporter_name, page_url, created_at',
      )
      .single();

    if (error || !data) {
      console.error('Supabase bug_reports insert error:', error?.message);
      throw new Error('Failed to save bug report');
    }

    return mapRowToBug(data as SupabaseBugRow);
  }

  const created: BugReport = {
    id: crypto.randomUUID(),
    appTarget: input.appTarget,
    title: input.title,
    description: input.description,
    severity: input.severity,
    status: 'Open',
    reporterName: input.reporterName,
    pageUrl: input.pageUrl,
    createdAt: new Date().toISOString(),
  };

  memoryBugs.unshift(created);
  if (memoryBugs.length > 50) {
    memoryBugs.length = 50;
  }
  return created;
}

async function updateBugReportStatus(
  id: string,
  status: BugStatus,
): Promise<BugReport | null> {
  if (supabase) {
    const {data, error} = await supabase
      .from('bug_reports')
      .update({status})
      .eq('id', id)
      .select(
        'id, app_target, title, description, severity, status, reporter_name, page_url, created_at',
      )
      .maybeSingle();

    if (error) {
      console.error('Supabase bug_reports update error:', error.message);
      throw new Error('Failed to update bug report');
    }

    return data ? mapRowToBug(data as SupabaseBugRow) : null;
  }

  const existing = memoryBugs.find((bug) => bug.id === id);
  if (!existing) {
    return null;
  }
  existing.status = status;
  return {...existing};
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '32kb'}));

  app.get('/api/bugs', async (_req: Request, res: Response) => {
    try {
      const bugs = await listBugReports();
      res.json({bugs});
    } catch {
      res.status(500).json({error: 'Unable to load bug reports right now.'});
    }
  });

  app.get('/api/bugs/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write(`event: connected\ndata: ${JSON.stringify({ok: true})}\n\n`);
    sseClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  app.post('/api/bugs', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({error: 'Invalid request body.'});
      return;
    }

    const appTarget =
      typeof body.appTarget === 'string' && VALID_TARGETS.has(body.appTarget)
        ? (body.appTarget as BugAppTarget)
        : null;
    const severity =
      typeof body.severity === 'string' && VALID_SEVERITIES.has(body.severity)
        ? (body.severity as BugSeverity)
        : 'Medium';
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description =
      typeof body.description === 'string' ? body.description.trim() : '';
    const reporterRaw =
      typeof body.reporterName === 'string' ? body.reporterName.trim() : '';
    const reporterName = (reporterRaw || 'Anonymous').slice(0, 60);
    const pageUrl = sanitizePageUrl(body.pageUrl);

    if (!appTarget) {
      res.status(400).json({error: 'Please select which app the bug affects.'});
      return;
    }
    if (title.length < 3 || title.length > 120) {
      res
        .status(400)
        .json({error: 'Bug title must be between 3 and 120 characters.'});
      return;
    }
    if (description.length < 5 || description.length > 1000) {
      res
        .status(400)
        .json({error: 'Please provide between 5 and 1000 characters of detail.'});
      return;
    }

    try {
      const created = await createBugReport({
        appTarget,
        title,
        description,
        severity,
        reporterName,
        pageUrl,
      });
      broadcastEvent('bug_created', created);
      res.status(201).json({bug: created});
    } catch {
      res.status(500).json({error: 'Unable to save bug report right now.'});
    }
  });

  app.patch('/api/bugs/:id', async (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const body = req.body as Record<string, unknown> | undefined;
    const status =
      body && typeof body.status === 'string' && VALID_STATUSES.has(body.status)
        ? (body.status as BugStatus)
        : null;

    if (!/^[0-9a-fA-F-]{8,64}$/.test(id)) {
      res.status(400).json({error: 'Invalid bug report ID.'});
      return;
    }
    if (!status) {
      res.status(400).json({error: 'Status must be Open or Resolved.'});
      return;
    }

    try {
      const updated = await updateBugReportStatus(id, status);
      if (!updated) {
        res.status(404).json({error: 'Bug report not found.'});
        return;
      }
      broadcastEvent('bug_updated', updated);
      res.json({bug: updated});
    } catch {
      res.status(500).json({error: 'Unable to update bug report right now.'});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

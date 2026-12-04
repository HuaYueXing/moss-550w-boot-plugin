/**
 * Host routes for the MOSS / 550W boot bundle.
 *
 * The animation itself is client-side. This side exists for the two jobs a
 * browser half cannot do for itself:
 *
 *   1. Serve the two boot WAVs. Inlined as `data:` URLs they made the client
 *      module 2.47 MiB, and a module that size lands late enough to leave the
 *      native splash on screen for a beat. Served files keep the module around
 *      170 KiB, so the overlay paints in the first frames instead.
 *   2. Accept small diagnostic beacons from the client and append them to one
 *      log file. A boot sequence that misbehaves on a real machine can then be
 *      read back instead of guessed at.
 *
 * Routes ride the composition's `webServer` service — the same registry the
 * shipped UI packages use. The desktop shell forwards `dsh-app://app/<path>`
 * to this server with its own cookie, and a browser reaches it over HTTP, so
 * one registration serves both.
 */

import { appendFileSync, mkdirSync, readFileSync, renameSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

/** Root of every route this bundle owns. */
export const ROUTE_PREFIX = '/plugins/moss-550w-boot'

const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url))

/** The self-contained preview page the settings panel opens. */
const PREVIEW_PAGE = fileURLToPath(new URL('../preview/moss-550w-boot.html', import.meta.url))

/** Soundtrack files, addressed by the client half. */
const TRACKS = {
  '/audio/bgm.wav': { file: 'bgm.wav', type: 'audio/wav' },
  '/audio/vo.wav': { file: 'vo_report.wav', type: 'audio/wav' },
}

const MAX_BODY_BYTES = 16 * 1024
const LOG_LIMIT_BYTES = 512 * 1024

/** Read-only cache: the tracks never change while the Host runs. */
const trackCache = new Map()

function track(name) {
  if (trackCache.has(name)) return trackCache.get(name)
  const bytes = readFileSync(join(ASSETS, name))
  trackCache.set(name, bytes)
  return bytes
}

/** `%TEMP%/moss-boot-plugin/diag.log` — outside the workspace, easy to find. */
export function logPath() {
  return join(tmpdir(), 'moss-boot-plugin', 'diag.log')
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-length', String(Buffer.byteLength(body)))
  res.end(body)
}

function sendAudio(res, track_, method) {
  const bytes = track(track_.file)
  res.statusCode = 200
  res.setHeader('content-type', track_.type)
  res.setHeader('content-length', String(bytes.length))
  /* Whole-file answers only: a 1.6 MiB local read needs no range algebra. */
  res.setHeader('accept-ranges', 'none')
  res.setHeader('cache-control', 'no-store')
  if (method === 'HEAD') {
    res.end()
    return
  }
  res.end(bytes)
}

function sendHtml(res, file) {
  const bytes = readFileSync(file)
  res.statusCode = 200
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.setHeader('content-length', String(bytes.length))
  res.setHeader('cache-control', 'no-store')
  res.end(bytes)
}

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk?.length ?? 0
    if (size > MAX_BODY_BYTES) {
      const error = new Error('body over ' + String(MAX_BODY_BYTES) + ' bytes')
      error.status = 413
      throw error
    }
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks).toString('utf8')
}

/** Keep the log bounded: one rotation, oldest window discarded. */
function appendLog(line) {
  const path = logPath()
  try {
    mkdirSync(join(tmpdir(), 'moss-boot-plugin'), { recursive: true })
    const size = statSync(path, { throwIfNoEntry: false })?.size ?? 0
    if (size > LOG_LIMIT_BYTES) renameSync(path, path + '.1')
    appendFileSync(path, line + '\n', 'utf8')
  } catch {
    /* Diagnostics must never take the boot down with them. */
  }
}

function readLogTail(limit = 200) {
  try {
    const text = readFileSync(logPath(), 'utf8')
    const lines = text.split('\n').filter(Boolean)
    return lines.slice(-limit)
  } catch {
    return []
  }
}

function handle(req, res) {
  const method = (req.method ?? 'GET').toUpperCase()
  let pathname = '/'
  try {
    pathname = new URL(req.url ?? '/', 'http://moss-boot.local').pathname
  } catch {
    sendJson(res, 400, { ok: false, error: 'invalid url' })
    return
  }
  const path = pathname.startsWith(ROUTE_PREFIX) ? pathname.slice(ROUTE_PREFIX.length) || '/' : '/'

  if (TRACKS[path] !== undefined) {
    if (method !== 'GET' && method !== 'HEAD') {
      sendJson(res, 405, { ok: false, error: 'method not allowed' })
      return
    }
    try {
      sendAudio(res, TRACKS[path], method)
    } catch (error) {
      sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
    }
    return
  }

  if (path === '/preview') {
    if (method !== 'GET' && method !== 'HEAD') {
      sendJson(res, 405, { ok: false, error: 'method not allowed' })
      return
    }
    try {
      sendHtml(res, PREVIEW_PAGE)
    } catch (error) {
      sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
    }
    return
  }

  if (path === '/api/ping') {
    sendJson(res, 200, { ok: true, value: { version: 1, log: logPath() } })
    return
  }

  if (path === '/api/diag') {
    if (method === 'POST') {
      Promise.resolve(readBody(req)).then(
        (raw) => {
          let entry
          try {
            entry = JSON.parse(raw)
          } catch {
            sendJson(res, 400, { ok: false, error: 'body is not JSON' })
            return
          }
          const stamp = new Date().toISOString()
          const event = String(entry?.event ?? 'event').slice(0, 64)
          const detail = entry?.detail === undefined ? '' : ' ' + JSON.stringify(entry.detail)
          const where = String(entry?.href ?? '').slice(0, 120)
          appendLog('[' + stamp + '] ' + event + ' ' + where + detail)
          sendJson(res, 200, { ok: true, value: { logged: true } })
        },
        (error) => sendJson(res, Number(error?.status) || 400, { ok: false, error: String(error?.message ?? error) }),
      )
      return
    }
    if (method === 'GET') {
      sendJson(res, 200, { ok: true, value: { path: logPath(), lines: readLogTail() } })
      return
    }
    sendJson(res, 405, { ok: false, error: 'method not allowed' })
    return
  }

  sendJson(res, 404, { ok: false, error: 'unknown boot route ' + path })
}

/**
 * Register the routes on a context that owns `webServer`.
 * @returns the disposer, or null when the service is missing.
 */
function attach(host, logger) {
  let webServer
  try {
    webServer = typeof host?.get === 'function' ? host.get('webServer') : undefined
  } catch {
    webServer = undefined
  }
  if (!webServer || typeof webServer.register !== 'function') {
    logger?.warn?.('[moss-boot] webServer unavailable: boot audio and diagnostics stay unserved')
    return null
  }
  let dispose = null
  try {
    dispose = webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler: handle })
  } catch (error) {
    logger?.warn?.('[moss-boot] boot routes not registered: ' + String(error?.message ?? error))
    return null
  }
  try {
    if (typeof host.effect === 'function') host.effect(() => dispose, 'moss-boot: boot routes')
  } catch {
    /* the registration's own disposer still covers teardown */
  }
  return dispose
}

/**
 * Mount the routes on the plugin's lifecycle: prefer the service that is
 * already there, otherwise wait for it through `ctx.inject`.
 * @param ctx - plugin context.
 * @param logger - optional `{ info, warn }` used for one line of reporting.
 */
export function mountRoutes(ctx, logger) {
  if (attach(ctx, logger) !== null) return true
  try {
    if (typeof ctx?.inject === 'function') {
      ctx.inject(['webServer'], (sub) => {
        attach(sub, logger)
      })
      return true
    }
  } catch {
    /* fall through to the warning below */
  }
  return false
}

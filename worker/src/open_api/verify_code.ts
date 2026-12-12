import { Hono } from 'hono'
import { getDomains, getDefaultDomains } from '../utils'
import { resolveRawEmailRow } from '../gzip'
import { commonParseMail } from '../utils/mail_parser'
import {
    extractVerificationCode,
    normalizeEmailInput,
    stripHtmlToText,
} from '../utils/extract_code'

const api = new Hono<HonoCustomType>()

const getPrimaryDomain = (c: any): string => {
    const defaultDomains = getDefaultDomains(c)
    if (defaultDomains && defaultDomains.length > 0) return defaultDomains[0]
    const allDomains = getDomains(c)
    return allDomains && allDomains.length > 0 ? allDomains[0] : ''
}

api.get('/open_api/code_config', async (c) => {
    const domains = getDomains(c)
    return c.json({
        defaultDomain: getPrimaryDomain(c),
        domains,
        title: c.env.TITLE || 'AI邮箱',
    })
})

api.get('/open_api/extract_code', async (c) => {
    const rawAddress = c.req.query('address') || ''
    const defaultDomain = getPrimaryDomain(c)
    const address = normalizeEmailInput(rawAddress, defaultDomain)

    if (!address || !address.includes('@')) {
        return c.json({ error: '请输入有效的邮箱地址或前缀' }, 400)
    }

    const domain = address.split('@')[1]
    const allowedDomains = getDomains(c).map(d => d.toLowerCase())
    if (allowedDomains.length > 0 && !allowedDomains.includes(domain)) {
        return c.json({ error: `不支持的邮箱域名：@${domain}` }, 400)
    }

    const { results } = await c.env.DB.prepare(
        `SELECT * FROM raw_mails WHERE address = ? ORDER BY id DESC LIMIT 5`
    ).bind(address).all()

    const rows = (results || []) as Record<string, unknown>[]
    const mails = await Promise.all(
        rows.map(async (row) => {
            const resolved = await resolveRawEmailRow(c.env.DB, row) as Record<string, unknown>
            const raw = typeof resolved.raw === 'string' ? resolved.raw : ''
            const parsed = raw ? await commonParseMail({ rawEmail: raw }) : undefined
            const subject = parsed?.subject ?? ''
            const text = parsed?.text ?? ''
            const html = parsed?.html ?? ''
            const code = extractVerificationCode({ subject, text, html })
            const plainBody = (text || stripHtmlToText(html)).replace(/\s+/g, ' ').trim()
            return {
                id: resolved.id,
                sender: parsed?.sender?.trim() || String(resolved.source || ''),
                subject,
                created_at: resolved.created_at,
                code,
                snippet: plainBody.slice(0, 180),
            }
        })
    )

    const matchedMail = mails.find(m => m.code) || null

    return c.json({
        address,
        code: matchedMail?.code || null,
        matchedMail,
        mails,
    })
})

export { api }

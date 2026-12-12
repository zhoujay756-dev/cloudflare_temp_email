const YEAR_REGEX = /^20[2-3]\d$/;

const KEYWORD_PATTERN =
    '(?:验证码|校验码|动态码|安全码|登录码|确认码|一次性密码|' +
    'verification\\s*code|security\\s*code|login\\s*code|sign-?in\\s*code|confirm(?:ation)?\\s*code|' +
    'one-?time\\s*(?:code|password|passcode)|passcode|otp|pin\\s*code|code|' +
    '認証コード|確認コード|ログインコード|' +
    '인증\\s*번호|인증\\s*코드|확인\\s*코드|' +
    'код\\s*подтверждения|код|' +
    'mã\\s*xác\\s*(?:nhận|minh|thực)|mã\\s*đăng\\s*nhập|' +
    'رمز\\s*التحقق|كود\\s*التحقق)';

export function normalizeEmailInput(input: string, defaultDomain: string): string {
    const trimmed = (input || '').trim().toLowerCase();
    if (!trimmed) return '';
    if (trimmed.includes('@')) {
        return trimmed;
    }
    const cleanDomain = (defaultDomain || '').trim().toLowerCase().replace(/^@+/, '');
    return cleanDomain ? `${trimmed}@${cleanDomain}` : trimmed;
}

export function stripHtmlToText(html: string): string {
    if (!html) return '';
    return html
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(?:p|div|tr|li|h[1-6]|td)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function isValidCode(raw: string): boolean {
    const cleaned = raw.replace(/[\s-]/g, '');
    if (cleaned.length < 4 || cleaned.length > 8) return false;
    if (!/\d/.test(cleaned)) return false;
    if (YEAR_REGEX.test(cleaned)) return false;
    return true;
}

function normalizeCode(raw: string): string {
    return raw.replace(/[\s-]/g, '');
}

function matchKeywordCode(source: string): string | null {
    if (!source) return null;
    // Keyword followed within 40 chars by a 4-8 digit code (allowing 3-3 dash format)
    const numericAfterKeyword = new RegExp(
        `${KEYWORD_PATTERN}[^\\n\\dA-Z]{0,40}?(?:is|为|是|:|：)?\\s*(\\d{3}-\\d{3}|\\d{4,8})(?!\\d)`,
        'i'
    );
    const numMatch = source.match(numericAfterKeyword);
    if (numMatch && isValidCode(numMatch[1])) {
        return normalizeCode(numMatch[1]);
    }

    // Code right before keyword (e.g. "482910 is your verification code")
    const numericBeforeKeyword = new RegExp(
        `(?<!\\d)(\\d{3}-\\d{3}|\\d{4,8})\\s+(?:is\\s+your\\s+|是您的|为您的)?${KEYWORD_PATTERN}`,
        'i'
    );
    const beforeMatch = source.match(numericBeforeKeyword);
    if (beforeMatch && isValidCode(beforeMatch[1])) {
        return normalizeCode(beforeMatch[1]);
    }

    // Alphanumeric uppercase code after explicit keyword (e.g. "Code: A7B9C2")
    const alphaNumAfterKeyword = new RegExp(
        `${KEYWORD_PATTERN}\\s*(?:is|为|是|:|：)?\\s*([A-Z0-9]{4,8})(?![A-Za-z0-9])`,
        'i'
    );
    const alphaMatch = source.match(alphaNumAfterKeyword);
    if (alphaMatch && /[A-Z]/.test(alphaMatch[1]) && /\d/.test(alphaMatch[1]) && isValidCode(alphaMatch[1])) {
        return normalizeCode(alphaMatch[1]);
    }

    return null;
}

export function extractVerificationCode(params: {
    subject?: string;
    text?: string;
    html?: string;
}): string | null {
    const subject = (params.subject || '').trim();
    const bodyText = (params.text || '').trim() || stripHtmlToText(params.html || '');

    // Priority 1: explicit keyword match in subject
    const subjectKeyword = matchKeywordCode(subject);
    if (subjectKeyword) return subjectKeyword;

    // Priority 2: standalone 4-8 digit number in subject (excluding years)
    const subjectDigits = subject.match(/(?<!\d)(\d{3}-\d{3}|\d{4,8})(?!\d)/g);
    if (subjectDigits) {
        for (const candidate of subjectDigits) {
            if (isValidCode(candidate)) return normalizeCode(candidate);
        }
    }

    // Priority 3: explicit keyword match in body
    const bodyKeyword = matchKeywordCode(bodyText);
    if (bodyKeyword) return bodyKeyword;

    // Priority 4: standalone 4-8 digit line in body
    const lines = bodyText.split(/\r?\n/);
    for (const line of lines) {
        const m = line.match(/^\s*(\d{3}-\d{3}|\d{4,8})\s*$/);
        if (m && isValidCode(m[1])) {
            return normalizeCode(m[1]);
        }
    }

    return null;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
    normalizeEmailInput,
    stripHtmlToText,
    extractVerificationCode,
} from './extract_code.ts';

test('normalizeEmailInput auto-completes prefix with default domain', () => {
    assert.equal(normalizeEmailInput('TestUser', 'veipin.top'), 'testuser@veipin.top');
    assert.equal(normalizeEmailInput('  abc@veipin.top  ', 'veipin.top'), 'abc@veipin.top');
    assert.equal(normalizeEmailInput('   ', 'veipin.top'), '');
});

test('extractVerificationCode extracts Chinese and English subject codes', () => {
    assert.equal(
        extractVerificationCode({ subject: '【AI邮箱】您的登录验证码是 482910，5分钟内有效' }),
        '482910'
    );
    assert.equal(
        extractVerificationCode({ subject: 'Your Muse AI verification code is 739104' }),
        '739104'
    );
    assert.equal(
        extractVerificationCode({ subject: '519-284 is your login code' }),
        '519284'
    );
});

test('extractVerificationCode extracts multilingual subject codes (JP / KR / VI / RU)', () => {
    assert.equal(
        extractVerificationCode({ subject: '認証コード: 884210' }),
        '884210'
    );
    assert.equal(
        extractVerificationCode({ subject: '[Service] 인증번호 620194 입력해 주세요' }),
        '620194'
    );
    assert.equal(
        extractVerificationCode({ subject: 'Mã xác nhận của bạn là 903122' }),
        '903122'
    );
    assert.equal(
        extractVerificationCode({ subject: 'Ваш код подтверждения: 314159' }),
        '314159'
    );
});

test('extractVerificationCode extracts code from HTML body and ignores years/CSS', () => {
    const html = `
        <style>.box { color: #123456; width: 2026px; }</style>
        <div>© 2026 Example Inc.</div>
        <p>Please enter the following verification code to sign in:</p>
        <div style="font-size: 28px;">928471</div>
    `;
    assert.equal(extractVerificationCode({ subject: 'Sign in to Example', html }), '928471');
});

test('extractVerificationCode extracts standalone digit line in plain text body', () => {
    const text = 'Hi there,\n\nUse this one-time password:\n\n402819\n\nExpires in 10 minutes.';
    assert.equal(extractVerificationCode({ subject: 'Welcome', text }), '402819');
});

test('extractVerificationCode ignores year-only subjects and returns null when absent', () => {
    assert.equal(extractVerificationCode({ subject: '2026 Annual Report', text: 'No code here.' }), null);
});

test('stripHtmlToText removes style/script tags cleanly', () => {
    const out = stripHtmlToText('<style>body{color:#999999}</style><p>Hello&nbsp;World</p>');
    assert.equal(out, 'Hello World');
});

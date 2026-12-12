<script setup>
import { ref, onMounted, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { useMessage } from 'naive-ui'
import useClipboard from 'vue-clipboard3'
import {
  EmailOutlined,
  VpnKeyOutlined,
  ContentCopyOutlined,
  RefreshOutlined,
  CheckOutlined,
  VerifiedUserOutlined,
} from '@vicons/material'

const message = useMessage()
const { toClipboard } = useClipboard()

const defaultDomain = ref('veipin.top')
const siteTitle = ref('AI邮箱')
const emailInput = ref('')
const loading = ref(false)
const hasQueried = ref(false)
const copied = ref(false)
const errorMsg = ref('')
const result = ref(null)
const expandedId = ref(null)

useHead({
  title: () => `${siteTitle.value} · 验证码提取`,
})

const placeholderText = computed(() =>
  `请输入邮箱地址或前缀，例如 test@${defaultDomain.value || 'veipin.top'}`
)

const fetchConfig = async () => {
  try {
    const res = await fetch('/open_api/code_config')
    if (res.ok) {
      const data = await res.json()
      if (data.defaultDomain) defaultDomain.value = data.defaultDomain
      if (data.title) siteTitle.value = data.title
    }
  } catch (e) {
    console.error(e)
  }
}

const fetchCode = async () => {
  const query = emailInput.value.trim()
  if (!query) {
    message.warning('请先输入邮箱地址或前缀')
    return
  }
  loading.value = true
  errorMsg.value = ''
  copied.value = false
  try {
    const res = await fetch(`/open_api/extract_code?address=${encodeURIComponent(query)}`)
    const data = await res.json()
    hasQueried.value = true
    if (!res.ok) {
      result.value = null
      errorMsg.value = data.error || '查询失败，请稍后重试'
      return
    }
    result.value = data
    expandedId.value = null
  } catch (e) {
    hasQueried.value = true
    result.value = null
    errorMsg.value = e?.message || '网络异常，请稍后重试'
  } finally {
    loading.value = false
  }
}

const copyText = async (text) => {
  if (!text) return
  try {
    await toClipboard(text)
    copied.value = true
    message.success(`已复制验证码：${text}`)
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (e) {
    message.error('复制失败，请手动选中复制')
  }
}

const formatTime = (timeStr) => {
  if (!timeStr) return '-'
  const normalized = String(timeStr).includes('T')
    ? timeStr
    : String(timeStr).replace(' ', 'T') + 'Z'
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return String(timeStr)
  return date.toLocaleString('zh-CN', {
    hour12: false,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

const toggleExpand = (id) => {
  expandedId.value = expandedId.value === id ? null : id
}

onMounted(() => {
  fetchConfig()
})
</script>

<template>
  <div class="code-page">
    <div class="dot-bg" aria-hidden="true"></div>
    <main class="shell">
      <header class="hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>{{ siteTitle }} · 验证码助手</span>
        </div>
        <div class="logo-box">
          <n-icon :component="VpnKeyOutlined" :size="26" />
        </div>
        <h1 class="title">获取邮箱验证码</h1>
        <p class="subtitle">输入邮箱地址或前缀，自动识别多语言邮件中的最新登录验证码</p>
      </header>

      <section class="main-card">
        <div class="search-row">
          <n-input
            v-model:value="emailInput"
            size="large"
            clearable
            :placeholder="placeholderText"
            class="email-input"
            @keyup.enter="fetchCode"
          >
            <template #prefix>
              <n-icon :component="EmailOutlined" class="input-icon" />
            </template>
          </n-input>
          <n-button
            type="primary"
            size="large"
            :loading="loading"
            class="fetch-btn"
            @click="fetchCode"
          >
            <template #icon>
              <n-icon :component="VerifiedUserOutlined" />
            </template>
            获取验证码
          </n-button>
        </div>

        <p class="hint">
          支持完整邮箱或前缀（自动补全 <code>@{{ defaultDomain }}</code>），自动识别中 / 英 / 日 / 韩 / 俄 / 越等多语言主题与正文验证码
        </p>

        <div class="result-area">
          <!-- Loading -->
          <div v-if="loading" class="empty-box">
            <n-spin size="medium" />
            <p class="empty-title">正在读取最新邮件...</p>
          </div>

          <!-- Error -->
          <div v-else-if="errorMsg" class="alert-box">
            <p class="alert-title">{{ errorMsg }}</p>
          </div>

          <!-- Default Empty -->
          <div v-else-if="!hasQueried" class="empty-box">
            <n-icon :component="EmailOutlined" :size="28" class="empty-icon" />
            <p class="empty-title">输入邮箱，获取最新验证码</p>
            <p class="empty-sub">验证码会清晰显示在这里</p>
          </div>

          <!-- Queried Result -->
          <div v-else-if="result" class="result-content">
            <!-- Code Found -->
            <div v-if="result.code" class="code-panel">
              <div class="code-panel-top">
                <span class="status-badge">已提取最新验证码</span>
                <span class="mbox-tag">{{ result.address }}</span>
              </div>

              <div class="code-display" title="点击复制验证码" @click="copyText(result.code)">
                {{ result.code }}
              </div>

              <div class="code-actions">
                <n-button type="primary" size="medium" @click="copyText(result.code)">
                  <template #icon>
                    <n-icon :component="copied ? CheckOutlined : ContentCopyOutlined" />
                  </template>
                  {{ copied ? '已复制' : '一键复制验证码' }}
                </n-button>
                <n-button secondary size="medium" :loading="loading" @click="fetchCode">
                  <template #icon>
                    <n-icon :component="RefreshOutlined" />
                  </template>
                  刷新
                </n-button>
              </div>

              <div v-if="result.matchedMail" class="meta-grid">
                <div class="meta-item">
                  <span class="meta-label">发件人</span>
                  <span class="meta-val">{{ result.matchedMail.sender || '-' }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">接收时间</span>
                  <span class="meta-val">{{ formatTime(result.matchedMail.created_at) }}</span>
                </div>
                <div class="meta-item meta-full">
                  <span class="meta-label">邮件主题</span>
                  <span class="meta-val">{{ result.matchedMail.subject || '(无主题)' }}</span>
                </div>
              </div>
            </div>

            <!-- No Code Found -->
            <div v-else class="alert-box">
              <div class="code-panel-top" style="margin-bottom: 8px;">
                <span class="status-badge muted">
                  {{ result.mails?.length ? '未自动识别到验证码' : '暂未收到邮件' }}
                </span>
                <span class="mbox-tag">{{ result.address }}</span>
              </div>
              <p class="alert-sub">
                {{
                  result.mails?.length
                    ? '已拉取到最新邮件，可点击下方邮件查看主题与正文摘要。'
                    : '请确认发件方已发送邮件，等待几秒后点击刷新重试。'
                }}
              </p>
              <div style="margin-top: 12px;">
                <n-button secondary size="small" :loading="loading" @click="fetchCode">
                  <template #icon>
                    <n-icon :component="RefreshOutlined" />
                  </template>
                  重新检查
                </n-button>
              </div>
            </div>

            <!-- Recent Mails List -->
            <div v-if="result.mails && result.mails.length > 0" class="recent-section">
              <div class="recent-header">
                <span>最近收到的邮件（{{ result.mails.length }}）</span>
                <span class="recent-tip">点击展开正文摘要</span>
              </div>
              <div class="mail-list">
                <div
                  v-for="mail in result.mails"
                  :key="mail.id"
                  class="mail-row"
                  @click="toggleExpand(mail.id)"
                >
                  <div class="mail-row-main">
                    <span class="mail-subject">{{ mail.subject || '(无主题)' }}</span>
                    <div class="mail-row-right">
                      <span
                        v-if="mail.code"
                        class="mini-code"
                        title="点击复制"
                        @click.stop="copyText(mail.code)"
                      >
                        {{ mail.code }}
                      </span>
                      <span class="mail-time">{{ formatTime(mail.created_at) }}</span>
                    </div>
                  </div>
                  <div v-if="expandedId === mail.id" class="mail-snippet">
                    <div class="snippet-sender">发件人：{{ mail.sender || '-' }}</div>
                    <div class="snippet-body">{{ mail.snippet || '(无纯文本内容)' }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer class="page-footer">
        <span>验证码在服务端只读提取 · 不会删除原邮件</span>
        <span class="footer-sep">·</span>
        <a href="/" class="footer-link">返回 {{ siteTitle }}</a>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.code-page {
  min-height: 100vh;
  background-color: var(--minimal-bg, #fafafa);
  color: var(--minimal-text, #09090b);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  position: relative;
  overflow-x: hidden;
}

.dot-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(rgba(9, 9, 11, 0.08) 1px, transparent 1px);
  background-size: 24px 24px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 85%);
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), transparent 85%);
}

.shell {
  width: 100%;
  max-width: 640px;
  position: relative;
  z-index: 1;
}

.hero {
  text-align: center;
  margin-bottom: 24px;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--minimal-border, #e4e4e7);
  background: var(--minimal-surface, #ffffff);
  font-size: 12px;
  font-weight: 500;
  color: var(--minimal-text-muted, #52525b);
  margin-bottom: 16px;
}

.eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #18181b;
}

.logo-box {
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  border-radius: 14px;
  background: #18181b;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(9, 9, 11, 0.14);
}

.title {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #09090b;
}

.subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--minimal-text-muted, #71717a);
}

.main-card {
  background: var(--minimal-surface, #ffffff);
  border: 1px solid var(--minimal-border, #e4e4e7);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 30px rgba(9, 9, 11, 0.05);
}

.search-row {
  display: flex;
  gap: 10px;
  align-items: stretch;
}

.email-input {
  flex: 1;
}

.input-icon {
  color: #71717a;
}

.fetch-btn {
  min-width: 136px;
  font-weight: 600;
}

.hint {
  margin: 10px 0 0;
  font-size: 12px;
  color: #71717a;
  line-height: 1.5;
}

.hint code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  background: #f4f4f5;
  color: #18181b;
  padding: 1px 5px;
  border-radius: 4px;
}

.result-area {
  margin-top: 20px;
}

.empty-box {
  border: 1.5px dashed #e4e4e7;
  border-radius: 12px;
  padding: 36px 20px;
  text-align: center;
  background: #fafafa;
}

.empty-icon {
  color: #a1a1aa;
  margin-bottom: 8px;
}

.empty-title {
  margin: 6px 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: #27272a;
}

.empty-sub {
  margin: 0;
  font-size: 12.5px;
  color: #a1a1aa;
}

.code-panel {
  border: 1px solid #e4e4e7;
  border-radius: 12px;
  padding: 20px;
  background: #fafafa;
}

.code-panel-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 999px;
  background: #18181b;
  color: #ffffff;
}

.status-badge.muted {
  background: #e4e4e7;
  color: #3f3f46;
}

.mbox-tag {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  color: #52525b;
  background: #ffffff;
  border: 1px solid #e4e4e7;
  padding: 2px 10px;
  border-radius: 999px;
}

.code-display {
  margin: 18px 0 16px;
  padding: 16px 12px;
  text-align: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 40px;
  font-weight: 700;
  letter-spacing: 0.18em;
  font-variant-numeric: tabular-nums;
  color: #09090b;
  background: #ffffff;
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  cursor: pointer;
  user-select: all;
  transition: border-color 0.15s ease, transform 0.1s ease;
}

.code-display:hover {
  border-color: #18181b;
}

.code-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 18px;
}

.meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid #e4e4e7;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.meta-full {
  grid-column: 1 / -1;
}

.meta-label {
  font-size: 11.5px;
  color: #71717a;
}

.meta-val {
  font-size: 13px;
  color: #18181b;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.alert-box {
  border: 1px solid #e4e4e7;
  border-radius: 12px;
  padding: 18px;
  background: #fafafa;
}

.alert-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #18181b;
}

.alert-sub {
  margin: 0;
  font-size: 13px;
  color: #52525b;
}

.recent-section {
  margin-top: 16px;
}

.recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  color: #52525b;
  margin-bottom: 8px;
}

.recent-tip {
  font-weight: 400;
  color: #a1a1aa;
}

.mail-list {
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  overflow: hidden;
  background: #ffffff;
}

.mail-row {
  padding: 10px 12px;
  border-bottom: 1px solid #f4f4f5;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.mail-row:last-child {
  border-bottom: none;
}

.mail-row:hover {
  background: #fafafa;
}

.mail-row-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.mail-subject {
  font-size: 13px;
  font-weight: 500;
  color: #18181b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.mail-row-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.mini-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 5px;
  background: #18181b;
  color: #ffffff;
}

.mail-time {
  font-size: 11.5px;
  color: #a1a1aa;
  font-variant-numeric: tabular-nums;
}

.mail-snippet {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #e4e4e7;
  font-size: 12px;
  color: #52525b;
  line-height: 1.55;
}

.snippet-sender {
  font-weight: 600;
  margin-bottom: 4px;
  color: #27272a;
}

.snippet-body {
  word-break: break-word;
}

.page-footer {
  margin-top: 20px;
  text-align: center;
  font-size: 12px;
  color: #a1a1aa;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.footer-link {
  color: #52525b;
  text-decoration: none;
  font-weight: 500;
}

.footer-link:hover {
  color: #09090b;
  text-decoration: underline;
}

@media (max-width: 600px) {
  .code-page {
    padding: 20px 12px;
    align-items: flex-start;
  }

  .main-card {
    padding: 16px;
  }

  .search-row {
    flex-direction: column;
  }

  .fetch-btn {
    width: 100%;
  }

  .code-display {
    font-size: 32px;
    letter-spacing: 0.14em;
  }

  .meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>

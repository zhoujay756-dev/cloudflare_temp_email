<script setup>
import {
  darkTheme,
} from 'naive-ui'
import { computed, onMounted, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useI18n } from 'vue-i18n'
import { useGlobalState } from './store'
import { useIsMobile } from './utils/composables'
import Header from './views/Header.vue';
import Footer from './views/Footer.vue';
import { api } from './api'
import { getNaiveLocaleConfig } from './i18n/naive-locale'
import { naiveRtl } from './i18n/naive-rtl'
import { getLocaleDirection } from './i18n/locale-registry'
import { DEFAULT_LOCALE, isSupportedLocale } from './i18n/utils'
import { APP_CONFIG } from './config'

const {
  isDark, loading, useSideMargin, telegramApp, isTelegram
} = useGlobalState()
const adClient = APP_CONFIG.GOOGLE_AD_CLIENT;
const adSlot = APP_CONFIG.GOOGLE_AD_SLOT;
const { locale } = useI18n({ useScope: 'global' });
const route = useRoute();
const isStandalonePage = computed(() => !!route.meta?.standalone);
const theme = computed(() => (isDark.value && !isStandalonePage.value) ? darkTheme : null)
const localeConfig = computed(() => getNaiveLocaleConfig(isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE))
const direction = computed(() => getLocaleDirection(isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE))
const rtlConfig = computed(() => direction.value === 'rtl' ? naiveRtl : undefined)
const ARABIC_FONT_FAMILY = "'Noto Sans Arabic', system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif"
const BASE_FONT_FAMILY = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"

const themeOverrides = computed(() => {
  const fontFamily = direction.value === 'rtl' ? ARABIC_FONT_FAMILY : BASE_FONT_FAMILY
  if (isDark.value) {
    return {
      common: {
        fontFamily,
        primaryColor: '#fafafa',
        primaryColorHover: '#e4e4e7',
        primaryColorPressed: '#d4d4d8',
        primaryColorSuppl: '#a1a1aa',
        infoColor: '#e4e4e7',
        infoColorHover: '#ffffff',
        infoColorPressed: '#d4d4d8',
        infoColorSuppl: '#a1a1aa',
        successColor: '#e4e4e7',
        successColorHover: '#ffffff',
        successColorPressed: '#d4d4d8',
        bodyColor: '#09090b',
        cardColor: '#111113',
        modalColor: '#111113',
        popoverColor: '#18181b',
        tableColor: '#111113',
        inputColor: '#111113',
        borderColor: '#27272a',
        dividerColor: '#27272a',
        hoverColor: '#18181b',
        borderRadius: '8px',
        borderRadiusSmall: '6px',
      },
      Button: {
        borderRadiusMedium: '8px',
        borderRadiusSmall: '7px',
        fontWeight: '500',
        textColorPrimary: '#09090b',
        textColorHoverPrimary: '#09090b',
        textColorPressedPrimary: '#09090b',
        textColorFocusPrimary: '#09090b',
      },
      Card: {
        borderRadius: '12px',
        borderColor: '#27272a',
        color: '#111113',
        colorEmbedded: '#111113',
      },
      Tabs: {
        barColor: '#fafafa',
        tabTextColorActiveLine: '#fafafa',
        tabTextColorHoverLine: '#e4e4e7',
        tabTextColorLine: '#a1a1aa',
        tabFontWeightActive: '600',
      },
      Alert: {
        colorInfo: '#18181b',
        borderInfo: '1px solid #27272a',
        titleTextColorInfo: '#fafafa',
        contentTextColorInfo: '#d4d4d8',
      },
      Input: {
        borderRadius: '8px',
        border: '1px solid #27272a',
        borderHover: '1px solid #52525b',
        borderFocus: '1px solid #fafafa',
        boxShadowFocus: '0 0 0 2px rgba(250, 250, 250, 0.12)',
      },
      Select: {
        peers: {
          InternalSelection: {
            borderRadius: '8px',
            border: '1px solid #27272a',
            borderHover: '1px solid #52525b',
            borderFocus: '1px solid #fafafa',
            borderActive: '1px solid #fafafa',
          },
        },
      },
    }
  }
  return {
    common: {
      fontFamily,
      primaryColor: '#18181b',
      primaryColorHover: '#27272a',
      primaryColorPressed: '#09090b',
      primaryColorSuppl: '#3f3f46',
      infoColor: '#27272a',
      infoColorHover: '#3f3f46',
      infoColorPressed: '#18181b',
      infoColorSuppl: '#52525b',
      successColor: '#18181b',
      successColorHover: '#27272a',
      successColorPressed: '#09090b',
      bodyColor: '#fafafa',
      cardColor: '#ffffff',
      modalColor: '#ffffff',
      popoverColor: '#ffffff',
      tableColor: '#ffffff',
      inputColor: '#ffffff',
      borderColor: '#e4e4e7',
      dividerColor: '#e4e4e7',
      hoverColor: '#f4f4f5',
      borderRadius: '8px',
      borderRadiusSmall: '6px',
    },
    Button: {
      borderRadiusMedium: '8px',
      borderRadiusSmall: '7px',
      fontWeight: '500',
      textColorPrimary: '#ffffff',
      textColorHoverPrimary: '#ffffff',
      textColorPressedPrimary: '#ffffff',
      textColorFocusPrimary: '#ffffff',
    },
    Card: {
      borderRadius: '12px',
      borderColor: '#e4e4e7',
      color: '#ffffff',
      colorEmbedded: '#ffffff',
    },
    Tabs: {
      barColor: '#18181b',
      tabTextColorActiveLine: '#09090b',
      tabTextColorHoverLine: '#18181b',
      tabTextColorLine: '#71717a',
      tabFontWeightActive: '600',
    },
    Alert: {
      colorInfo: '#f4f4f5',
      borderInfo: '1px solid #e4e4e7',
      titleTextColorInfo: '#09090b',
      contentTextColorInfo: '#3f3f46',
    },
    Input: {
      borderRadius: '8px',
      border: '1px solid #e4e4e7',
      borderHover: '1px solid #a1a1aa',
      borderFocus: '1px solid #18181b',
      boxShadowFocus: '0 0 0 2px rgba(24, 24, 27, 0.08)',
    },
    Select: {
      peers: {
        InternalSelection: {
          borderRadius: '8px',
          border: '1px solid #e4e4e7',
          borderHover: '1px solid #a1a1aa',
          borderFocus: '1px solid #18181b',
          borderActive: '1px solid #18181b',
        },
      },
    },
  }
})
const isMobile = useIsMobile()
const showSideMargin = computed(() => !isMobile.value && useSideMargin.value);
const showAd = computed(() => !isMobile.value && adClient && adSlot);
const gridMaxCols = computed(() => showAd.value ? 8 : 12);

watchEffect(() => {
  if (typeof document === 'undefined') return
  document.documentElement.lang = isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE
  document.documentElement.dir = direction.value
  document.documentElement.classList.toggle('minimal-dark', !!isDark.value && !isStandalonePage.value)
})

if (showAd.value) {
  useHead({
    script: [{
      src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adClient}`,
      async: true,
      crossorigin: 'anonymous',
    }],
  })
}

onMounted(async () => {
  const isCodePath = typeof window !== 'undefined' && /\/code\/?$/.test(window.location.pathname);
  if (!isStandalonePage.value && !isCodePath) {
    try {
      await api.getUserSettings();
    } catch (error) {
      console.error(error);
    }
  }

  const token = APP_CONFIG.CF_WEB_ANALY_TOKEN;

  const exist = document.querySelector('script[src="https://static.cloudflareinsights.com/beacon.min.js"]') !== null
  if (token && !exist) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = `{ token: ${token} }`;
    document.body.appendChild(script);
  }

  // check if google ad is enabled
  if (showAd.value) {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }


  // check if telegram is enabled
  const enableTelegram = APP_CONFIG.IS_TELEGRAM;
  if (
    (typeof enableTelegram === 'boolean' && enableTelegram === true)
    ||
    (typeof enableTelegram === 'string' && enableTelegram === 'true')
  ) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://telegram.org/js/telegram-web-app.js';
      script.onload = resolve;
      script.onerror = reject;
      document.body.appendChild(script);
    });
    telegramApp.value = window.Telegram?.WebApp || {};
    isTelegram.value = !!window.Telegram?.WebApp?.initData;
  }
});
</script>

<template>
  <n-config-provider :locale="localeConfig.locale" :date-locale="localeConfig.dateLocale" :theme="theme" :theme-overrides="themeOverrides" :rtl="rtlConfig">
    <n-global-style />
    <n-spin description="loading..." :show="loading">
      <n-notification-provider container-style="margin-top: 60px;">
        <n-message-provider container-style="margin-top: 20px;">
          <router-view v-if="isStandalonePage"></router-view>
          <n-grid v-else x-gap="12" :cols="gridMaxCols">
            <n-gi v-if="showSideMargin" span="1">
              <div class="side" v-if="showAd">
                <ins class="adsbygoogle" style="display:block" :data-ad-client="adClient" :data-ad-slot="adSlot"
                  data-ad-format="auto" data-full-width-responsive="true"></ins>
              </div>
            </n-gi>
            <n-gi :span="!showSideMargin ? gridMaxCols : (gridMaxCols - 2)">
              <div class="main">
                <div class="app-shell">
                  <Header />
                  <main class="app-content">
                    <router-view></router-view>
                  </main>
                  <Footer />
                </div>
              </div>
            </n-gi>
            <n-gi v-if="showSideMargin" span="1">
              <div class="side" v-if="showAd">
                <ins class="adsbygoogle" style="display:block" :data-ad-client="adClient" :data-ad-slot="adSlot"
                  data-ad-format="auto" data-full-width-responsive="true"></ins>
              </div>
            </n-gi>
          </n-grid>
          <n-back-top />
        </n-message-provider>
      </n-notification-provider>
    </n-spin>
  </n-config-provider>
</template>


<style>
html:lang(ar) body {
  font-family: 'Noto Sans Arabic', system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif;
  line-height: 1.7;
}

.n-switch {
  margin-inline-start: 10px;
  margin-inline-end: 10px;
}

@media (hover: none) and (pointer: coarse) and (max-width: 1024px) {
  :where(input, textarea, select, [contenteditable="true"]) {
    font-size: 16px !important;
  }

  :where(.n-input, .n-input-number, .n-base-selection, .n-input-group-label) {
    --n-font-size: 16px !important;
  }
}
</style>

<style scoped>
.side {
  min-height: 100vh;
}

.main {
  min-height: 100vh;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 20px;
  text-align: start;
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-content {
  flex: 1 0 auto;
  padding-top: 20px;
  padding-bottom: 32px;
}

.n-grid {
  min-height: 100vh;
}

@media (max-width: 640px) {
  .main {
    padding: 0 12px;
  }

  .app-content {
    padding-top: 12px;
    padding-bottom: 20px;
  }
}
</style>

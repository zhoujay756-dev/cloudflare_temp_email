<script setup>
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import DOMPurify from 'dompurify'
const { openSettings } = useGlobalState()


const { t } = useScopedI18n('views.Footer')

</script>

<template>
    <footer class="minimal-footer">
        <n-space justify="center" :size="8">
            <n-text depth="3" class="footer-text">
                {{ t('copyright') }} © 2023-{{ new Date().getFullYear() }}
            </n-text>
            <n-text depth="3" class="footer-text" v-if="openSettings.copyright">
                <div v-html="DOMPurify.sanitize(openSettings.copyright)"></div>
            </n-text>
        </n-space>
    </footer>
</template>


<style scoped>
.minimal-footer {
    border-top: 1px solid var(--minimal-border);
    padding: 16px 0 24px;
    text-align: center;
}

.footer-text {
    font-size: 12px;
    color: var(--minimal-text-muted);
}
</style>

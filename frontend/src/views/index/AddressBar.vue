<script setup>
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { User, ExchangeAlt } from '@vicons/fa'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import Login from '../common/Login.vue'
import TelegramAddress from './TelegramAddress.vue'
import LocalAddress from './LocalAddress.vue'
import AddressManagement from '../user/AddressManagement.vue'
import { getRouterPathWithLang } from '../../utils'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'

const router = useRouter()

const {
    jwt, settings, showAddressCredential,
    isTelegram, addressPassword, showUserSystem, showUserMailboxes
} = useGlobalState()

const { locale, t } = useScopedI18n('views.index.AddressBar')

const showAddressManage = ref(false)

const onUserLogin = async () => {
    await router.push(getRouterPathWithLang("/user", locale.value))
}

onMounted(async () => {
    await api.getSettings();
});
</script>

<template>
    <div>
        <n-card :bordered="false" embedded v-if="!settings.fetched">
            <n-skeleton style="height: 50vh" />
        </n-card>
        <div v-else-if="settings.address" class="address-toolbar">
            <AddressSelect size="medium">
                <template #actions>
                    <n-button class="address-manage" size="medium" secondary
                        @click="showAddressManage = true">
                        <template #icon>
                            <n-icon :component="ExchangeAlt" />
                        </template>
                        {{ t('addressManage') }}
                    </n-button>
                </template>
            </AddressSelect>
        </div>
        <div v-else-if="isTelegram">
            <TelegramAddress />
        </div>
        <div v-else-if="showUserMailboxes" class="center">
            <n-card :bordered="false" embedded style="max-width: 900px; width: 100%;">
                <AddressManagement />
            </n-card>
        </div>
        <div v-else class="center">
            <n-card :bordered="true" class="auth-card">
                <n-alert v-if="jwt" type="warning" :show-icon="false" :bordered="false" closable>
                    <span>{{ t('fetchAddressError') }}</span>
                </n-alert>
                <Login />
                <n-divider v-if="showUserSystem" />
                <n-button v-if="showUserSystem" @click="onUserLogin" block secondary strong>
                    <template #icon>
                        <n-icon :component="User" />
                    </template>
                    {{ t('userCenter') }}
                </n-button>
            </n-card>
        </div>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="settings.address" :jwt="jwt"
            :address-password="addressPassword" />
        <n-modal v-model:show="showAddressManage" preset="card" :title="t('addressManage')"
            style="width: 720px;">
            <TelegramAddress v-if="isTelegram" />
            <AddressManagement v-else-if="showUserMailboxes" />
            <LocalAddress v-else />
        </n-modal>
    </div>
</template>

<style scoped>
.address-toolbar {
    background: var(--minimal-surface);
    border: 1px solid var(--minimal-border);
    border-radius: 12px;
    padding: 12px 16px;
    margin-bottom: 16px;
    box-shadow: var(--minimal-shadow-sm);
}

.auth-card {
    max-width: 440px;
    width: 100%;
    border-radius: 14px !important;
    box-shadow: var(--minimal-shadow-md) !important;
    padding: 4px 2px;
}

.n-alert {
    margin-top: 8px;
    margin-bottom: 12px;
    text-align: center;
}

.center {
    display: flex;
    text-align: start;
    place-items: center;
    justify-content: center;
    margin: 36px 0;
}

.address-manage {
    flex: 0 0 auto;
    white-space: nowrap;
}

@media (max-width: 640px) {
    .center {
        margin: 16px 0;
    }

    .address-toolbar {
        padding: 10px 12px;
    }
}
</style>

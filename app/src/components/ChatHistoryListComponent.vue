<template>
  <div>
    <h2 class="font-bold mb-4 text-xl" :class="isDark ? 'text-dark-subtle' : 'text-gray-800'">Chat History</h2>

    <!-- Pagination controls -->
    <div class="flex items-center gap-3 mb-4">
      <label class="flex items-center gap-2 text-sm" :class="isDark ? 'text-dark-subtle' : 'text-gray-600'">
        Chats per page
        <select
          v-model="pageSize"
          @change="goToPage(1)"
          class="px-2 py-1 rounded-lg text-sm border transition-colors focus:outline-none"
          :class="isDark
            ? 'bg-dark-surface text-dark-subtle border-dark-border'
            : 'bg-light-surface text-gray-700 border-light-strong'"
        >
          <option v-for="opt in pageSizeOptions" :key="opt" :value="opt">{{ opt }}</option>
        </select>
      </label>
      <span class="text-sm ml-auto" :class="isDark ? 'text-dark-subtle opacity-60' : 'text-gray-400'">
        Page {{ currentPage }}
      </span>
      <button
        :disabled="currentPage === 1 || loading"
        @click="goToPage(currentPage - 1)"
        class="px-3 py-1 rounded-lg text-sm border transition-colors disabled:opacity-40"
        :class="isDark
          ? 'bg-dark-surface text-dark-subtle border-dark-border hover:bg-dark-muted'
          : 'bg-light-surface text-gray-700 border-light-strong hover:bg-light-muted'"
      >← Prev</button>
      <button
        :disabled="chats.length < pageSize || loading"
        @click="goToPage(currentPage + 1)"
        class="px-3 py-1 rounded-lg text-sm border transition-colors disabled:opacity-40"
        :class="isDark
          ? 'bg-dark-surface text-dark-subtle border-dark-border hover:bg-dark-muted'
          : 'bg-light-surface text-gray-700 border-light-strong hover:bg-light-muted'"
      >Next →</button>
    </div>

    <div v-if="loading" class="text-center py-12" :class="isDark ? 'text-dark-subtle' : 'text-gray-500'">
      <div class="spinner mx-auto mb-4"></div>
      <p>Loading history...</p>
    </div>

    <div
      v-else-if="error"
      class="flex items-start gap-2 px-3 py-2 rounded-lg border text-sm"
      :class="isDark
        ? 'bg-red-950 text-red-400 border-red-800'
        : 'bg-red-50 text-red-600 border-red-200'"
    >
      <span>⚠</span>
      <span>{{ error }}</span>
    </div>

    <div v-else-if="chats.length === 0" class="text-center py-12" :class="isDark ? 'text-dark-subtle' : 'text-gray-500'">
      <p>No chat history available.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="chat in chats"
        :key="chat.chatId"
        class="rounded-lg border overflow-hidden"
        :class="isDark ? 'border-dark-border' : 'border-light-strong'"
      >
        <!-- Chat header -->
        <button
          class="w-full text-left px-4 py-3 flex items-start justify-between gap-4 transition-colors"
          :class="isDark
            ? 'bg-dark-surface hover:bg-dark-muted text-dark-subtle'
            : 'bg-light-surface hover:bg-light-muted text-gray-800'"
          @click="toggleChat(chat.chatId)"
        >
          <div class="flex flex-col gap-1 min-w-0">
            <span class="text-sm font-medium truncate">
              {{ firstQuestion(chat) || '(no question)' }}
            </span>
            <div class="flex flex-wrap gap-3 text-xs" :class="isDark ? 'text-dark-subtle opacity-60' : 'text-gray-500'">
              <span>{{ chat.entries.length }} exchange{{ chat.entries.length !== 1 ? 's' : '' }}</span>
              <span v-if="firstModel(chat)">{{ firstModel(chat) }}</span>
              <span v-if="firstDate(chat)">{{ firstDate(chat) }}</span>
            </div>
          </div>
          <span class="shrink-0 mt-0.5 text-xs" :class="isDark ? 'text-dark-subtle opacity-60' : 'text-gray-400'">
            {{ openChats.has(chat.chatId) ? '▲' : '▼' }}
          </span>
        </button>

        <!-- Chat entries -->
        <div v-if="openChats.has(chat.chatId)" class="flex flex-col divide-y" :class="isDark ? 'divide-dark-border' : 'divide-light-strong'">
          <div
            v-for="entry in chat.entries"
            :key="entry.contentId"
            class="px-4 py-3 flex flex-col gap-2"
            :class="isDark ? 'bg-dark-bg' : 'bg-white'"
          >
            <!-- Entry metadata row -->
            <div class="flex flex-wrap gap-3 text-xs" :class="isDark ? 'text-dark-subtle opacity-60' : 'text-gray-400'">
              <span v-if="entry.model" class="font-mono">{{ entry.model }}</span>
              <span v-if="entry.timeDifferenceFormatted">⏱ {{ entry.timeDifferenceFormatted }}</span>
              <span
                v-if="entry.conclusion"
                class="px-1.5 py-0.5 rounded text-xs font-medium"
                :class="conclusionClass(entry.conclusion)"
              >{{ entry.conclusion }}</span>
            </div>

            <!-- Question -->
            <div
              v-if="entry.question"
              class="rounded-md px-3 py-2 border-l-4"
              :class="isDark
                ? 'bg-dark-surface border-amber-500'
                : 'bg-blue-50 border-blue-400'"
            >
              <p class="text-xs font-bold uppercase tracking-wide mb-1.5"
                :class="isDark ? 'text-amber-400' : 'text-blue-500'">Question</p>
              <p class="text-sm whitespace-pre-wrap" :class="isDark ? 'text-dark-subtle' : 'text-gray-700'">{{ entry.question }}</p>
            </div>

            <!-- Answer -->
            <div
              v-if="entry.answer"
              class="rounded-md px-3 py-2 border-l-4"
              :class="isDark
                ? 'bg-dark-bg border-green-600'
                : 'bg-gray-50 border-green-500'"
            >
              <p class="text-xs font-bold uppercase tracking-wide mb-1.5"
                :class="isDark ? 'text-green-500' : 'text-green-600'">Answer</p>
              <p class="text-sm whitespace-pre-wrap" :class="isDark ? 'text-dark-subtle' : 'text-gray-700'">{{ entry.answer }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

import { ref, onMounted } from 'vue';
import OllamaClient from './../domain/OllamaClient';
import OllamaData from './../domain/OllamaData';
import { ChatHistory } from './../types/ChatHistory';

defineProps<{
  isDark: boolean;
}>();

const pageSizeOptions = [5, 10, 20, 40, 100];
const pageSize = ref(10);
const currentPage = ref(1);

const chats = ref<ChatHistory[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const openChats = ref<Set<string>>(new Set());
const serverDns = ref(localStorage.getItem('serverDns') ?? 'localhost:11434');

function toggleChat(chatId: string): void {
  if (openChats.value.has(chatId)) {
    openChats.value.delete(chatId);
  } else {
    openChats.value.add(chatId);
  }
}

function firstQuestion(chat: ChatHistory): string {
  return chat.entries[0]?.question?.split('\n')[0].trim() ?? '';
}

function firstModel(chat: ChatHistory): string {
  return chat.entries[0]?.model ?? '';
}

function firstDate(chat: ChatHistory): string {
  const ts = chat.entries[0]?.beginTs;
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function conclusionClass(conclusion: string): string {
  if (conclusion === 'Finished with success') {
    return 'bg-green-100 text-green-700';
  }
  if (conclusion === 'Aborted') {
    return 'bg-yellow-100 text-yellow-700';
  }
  return 'bg-gray-100 text-gray-600';
}

async function goToPage(page: number): Promise<void> {
  currentPage.value = page;
  openChats.value = new Set();
  await fetchHistory();
}

const fetchHistory = async () => {
  try {
    loading.value = true;
    const offset = (currentPage.value - 1) * pageSize.value;
    const ollamaClient = new OllamaClient(new OllamaData(serverDns.value));
    chats.value = await ollamaClient.getChatHistory(pageSize.value, offset);
    error.value = null;
  } catch (err) {
    error.value = 'Failed to load chat history';
    console.error('History fetch error:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchHistory();
});
</script>

<style scoped>
.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-left-color: #6b7280;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
